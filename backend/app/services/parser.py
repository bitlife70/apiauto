"""SQL DDL Parser using sqlglot with fallback regex."""

import re
from typing import List, Dict, Tuple


def parse_ddl(ddl: str) -> Tuple[List[Dict], List[Dict]]:
    """
    Parse SQL DDL and extract entities (tables) and relations (foreign keys).

    Returns:
        Tuple of (entities, relations)
    """
    # Try sqlglot first, fallback to regex
    try:
        import sqlglot
        from sqlglot import exp

        entities = []
        relations = []

        statements = sqlglot.parse(ddl)

        for statement in statements:
            if statement is None:
                continue
            if isinstance(statement, exp.Create) and getattr(statement, 'kind', None) == "TABLE":
                entity = parse_create_table_sqlglot(statement)
                if entity and entity.get("attributes"):
                    entities.append(entity)
                    fk_relations = extract_foreign_keys_sqlglot(statement, entity["name"])
                    relations.extend(fk_relations)

        if entities:
            return entities, relations
    except Exception as e:
        print(f"sqlglot parsing failed: {e}")

    # Fallback to regex parsing
    return fallback_parse(ddl)


def parse_create_table_sqlglot(statement) -> Dict:
    """Parse a CREATE TABLE statement using sqlglot."""
    from sqlglot import exp

    try:
        table_name = statement.this.name if statement.this else None
        if not table_name:
            return None

        attributes = []
        schema = statement.this

        if isinstance(schema, exp.Schema):
            for col_def in schema.expressions:
                if isinstance(col_def, exp.ColumnDef):
                    attr = parse_column_def_sqlglot(col_def)
                    if attr:
                        attributes.append(attr)
                elif isinstance(col_def, exp.PrimaryKey):
                    for col in col_def.expressions:
                        col_name = col.name if hasattr(col, 'name') else str(col)
                        for attr in attributes:
                            if attr["name"].lower() == col_name.lower():
                                attr["isPrimaryKey"] = True

        return {
            "name": table_name,
            "displayName": None,
            "description": None,
            "type": None,
            "attributes": attributes
        }
    except Exception as e:
        print(f"Error parsing table: {e}")
        return None


def parse_column_def_sqlglot(col_def) -> Dict:
    """Parse a column definition using sqlglot."""
    from sqlglot import exp

    try:
        name = col_def.name
        data_type = str(col_def.kind) if col_def.kind else "VARCHAR"

        is_pk = False
        is_nullable = True
        is_fk = False

        for constraint in col_def.constraints or []:
            if isinstance(constraint, exp.PrimaryKeyColumnConstraint):
                is_pk = True
                is_nullable = False
            elif isinstance(constraint, exp.NotNullColumnConstraint):
                is_nullable = False

        return {
            "name": name,
            "displayName": None,
            "dataType": data_type,
            "isPrimaryKey": is_pk,
            "isForeignKey": is_fk,
            "isNullable": is_nullable,
            "description": None
        }
    except Exception as e:
        print(f"Error parsing column: {e}")
        return None


def extract_foreign_keys_sqlglot(statement, table_name: str) -> List[Dict]:
    """Extract foreign key relations using sqlglot."""
    from sqlglot import exp

    relations = []
    try:
        schema = statement.this
        if not isinstance(schema, exp.Schema):
            return relations

        for item in schema.expressions:
            if isinstance(item, exp.ForeignKey):
                source_cols = [col.name for col in item.expressions if hasattr(col, 'name')]
                ref = item.args.get("reference")
                if ref:
                    target_table = ref.this.name if ref.this else None
                    target_cols = [col.name for col in ref.expressions] if ref.expressions else []

                    if target_table and source_cols:
                        relations.append({
                            "name": f"{table_name}_{target_table}_fk",
                            "sourceEntity": table_name,
                            "targetEntity": target_table,
                            "sourceAttribute": source_cols[0] if source_cols else None,
                            "targetAttribute": target_cols[0] if target_cols else "id",
                            "type": "many-to-one",
                            "isInferred": False,
                            "confidence": 1.0
                        })
    except Exception as e:
        print(f"Error extracting FKs: {e}")

    return relations


def fallback_parse(ddl: str) -> Tuple[List[Dict], List[Dict]]:
    """Fallback regex-based parser - more flexible pattern matching."""
    entities = []
    relations = []

    # Normalize DDL
    ddl_normalized = ddl.replace('\r\n', '\n').replace('\r', '\n')

    # More flexible pattern - handle with or without semicolon
    # Match CREATE TABLE ... ( ... ) with optional semicolon
    table_pattern = r'CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"\[\']?(\w+)[`"\]\']?\s*\(([\s\S]*?)\)(?:\s*;)?'

    for match in re.finditer(table_pattern, ddl_normalized, re.IGNORECASE):
        table_name = match.group(1)
        columns_str = match.group(2)

        attributes = []

        # Split by comma, but be careful with nested parentheses
        column_defs = split_column_definitions(columns_str)

        for col_def in column_defs:
            col_def = col_def.strip()
            if not col_def:
                continue

            # Skip constraint-only lines
            upper_def = col_def.upper()
            if upper_def.startswith(('PRIMARY KEY', 'FOREIGN KEY', 'UNIQUE', 'INDEX', 'CONSTRAINT', 'CHECK')):
                # Handle FOREIGN KEY
                fk_match = re.search(
                    r'FOREIGN\s+KEY\s*\([`"\[\']?(\w+)[`"\]\']?\)\s*REFERENCES\s+[`"\[\']?(\w+)[`"\]\']?\s*\([`"\[\']?(\w+)[`"\]\']?\)',
                    col_def, re.IGNORECASE
                )
                if fk_match:
                    source_col = fk_match.group(1)
                    target_table = fk_match.group(2)
                    target_col = fk_match.group(3)

                    # Mark attribute as FK
                    for attr in attributes:
                        if attr["name"].lower() == source_col.lower():
                            attr["isForeignKey"] = True

                    relations.append({
                        "name": f"{table_name}_{target_table}_fk",
                        "sourceEntity": table_name,
                        "targetEntity": target_table,
                        "sourceAttribute": source_col,
                        "targetAttribute": target_col,
                        "type": "many-to-one",
                        "isInferred": False,
                        "confidence": 1.0
                    })
                continue

            # Parse column definition
            col_match = re.match(
                r'[`"\[\']?(\w+)[`"\]\']?\s+(\w+(?:\s*\([^)]+\))?)',
                col_def, re.IGNORECASE
            )

            if col_match:
                col_name = col_match.group(1)
                col_type = col_match.group(2)

                # Check for PRIMARY KEY in the column definition
                is_pk = 'PRIMARY KEY' in upper_def or col_name.lower() == 'id'
                is_nullable = 'NOT NULL' not in upper_def
                is_fk = False

                # Check for inline REFERENCES
                if 'REFERENCES' in upper_def:
                    is_fk = True
                    ref_match = re.search(
                        r'REFERENCES\s+[`"\[\']?(\w+)[`"\]\']?\s*\([`"\[\']?(\w+)[`"\]\']?\)',
                        col_def, re.IGNORECASE
                    )
                    if ref_match:
                        target_table = ref_match.group(1)
                        target_col = ref_match.group(2)
                        relations.append({
                            "name": f"{table_name}_{target_table}_fk",
                            "sourceEntity": table_name,
                            "targetEntity": target_table,
                            "sourceAttribute": col_name,
                            "targetAttribute": target_col,
                            "type": "many-to-one",
                            "isInferred": False,
                            "confidence": 1.0
                        })

                attributes.append({
                    "name": col_name,
                    "displayName": None,
                    "dataType": col_type.upper(),
                    "isPrimaryKey": is_pk,
                    "isForeignKey": is_fk,
                    "isNullable": is_nullable,
                    "description": None
                })

        if attributes:
            entities.append({
                "name": table_name,
                "displayName": None,
                "description": None,
                "type": None,
                "attributes": attributes
            })

    return entities, relations


def split_column_definitions(columns_str: str) -> List[str]:
    """Split column definitions by comma, handling nested parentheses."""
    result = []
    current = []
    depth = 0

    for char in columns_str:
        if char == '(':
            depth += 1
            current.append(char)
        elif char == ')':
            depth -= 1
            current.append(char)
        elif char == ',' and depth == 0:
            result.append(''.join(current).strip())
            current = []
        else:
            current.append(char)

    if current:
        result.append(''.join(current).strip())

    return result
