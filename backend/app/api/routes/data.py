"""Data routes for entity data retrieval."""

from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from app.services.sample_db import execute_query, create_sample_database

router = APIRouter(prefix="/data", tags=["data"])


@router.get("/tables")
async def get_tables():
    """Get list of all tables in sample database."""
    create_sample_database()

    result = execute_query(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    )

    if result["success"]:
        tables = [row["name"] for row in result["data"]]
        return {"tables": tables}
    else:
        raise HTTPException(status_code=500, detail=result["error"])


@router.get("/tables/{table_name}")
async def get_table_data(
    table_name: str,
    limit: int = Query(default=100),
    offset: int = Query(default=0),
    sort_by: Optional[str] = Query(default=None),
    sort_order: str = Query(default="asc"),
    filter_column: Optional[str] = Query(default=None),
    filter_value: Optional[str] = Query(default=None)
):
    """Get data from a specific table with optional sorting and filtering."""
    create_sample_database()

    print(f"[DEBUG] sort_by={sort_by}, sort_order={sort_order}")
    print(f"[DEBUG] filter_column={filter_column}, filter_value={filter_value}")

    # Validate table name to prevent SQL injection
    valid_tables = ["categories", "customers", "products", "orders", "order_items"]
    if table_name not in valid_tables:
        raise HTTPException(status_code=404, detail=f"Table '{table_name}' not found")

    # Get column names for validation
    schema_result = execute_query(f"PRAGMA table_info({table_name})")
    valid_columns = [row["name"] for row in schema_result["data"]] if schema_result["success"] else []

    # Build WHERE clause for filtering
    where_clause = ""
    if filter_column and filter_value and filter_column in valid_columns:
        # Use LIKE for text search (case-insensitive)
        where_clause = f"WHERE {filter_column} LIKE '%{filter_value}%'"

    # Build ORDER BY clause for sorting
    order_clause = ""
    if sort_by and sort_by in valid_columns:
        order_direction = "DESC" if sort_order.lower() == "desc" else "ASC"
        order_clause = f"ORDER BY {sort_by} {order_direction}"

    # Get total count with filter
    count_query = f"SELECT COUNT(*) as count FROM {table_name} {where_clause}"
    count_result = execute_query(count_query)
    total_count = count_result["data"][0]["count"] if count_result["success"] else 0

    # Get data with pagination, sorting, and filtering
    data_query = f"SELECT * FROM {table_name} {where_clause} {order_clause} LIMIT {limit} OFFSET {offset}"
    result = execute_query(data_query)

    if result["success"]:
        return {
            "table": table_name,
            "data": result["data"],
            "totalCount": total_count,
            "limit": limit,
            "offset": offset,
            "sortBy": sort_by,
            "sortOrder": sort_order,
            "filterColumn": filter_column,
            "filterValue": filter_value
        }
    else:
        raise HTTPException(status_code=500, detail=result["error"])


@router.get("/tables/{table_name}/schema")
async def get_table_schema(table_name: str):
    """Get schema information for a specific table."""
    create_sample_database()

    # Validate table name
    valid_tables = ["categories", "customers", "products", "orders", "order_items"]
    if table_name not in valid_tables:
        raise HTTPException(status_code=404, detail=f"Table '{table_name}' not found")

    result = execute_query(f"PRAGMA table_info({table_name})")

    if result["success"]:
        columns = [
            {
                "name": row["name"],
                "type": row["type"],
                "nullable": not row["notnull"],
                "primaryKey": bool(row["pk"]),
                "defaultValue": row["dflt_value"]
            }
            for row in result["data"]
        ]
        return {"table": table_name, "columns": columns}
    else:
        raise HTTPException(status_code=500, detail=result["error"])
