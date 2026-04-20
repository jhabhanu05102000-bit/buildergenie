import { ExecuteStatementCommand, BatchExecuteStatementCommand } from '@aws-sdk/client-rds-data';
import { rdsClient, RDS_CONFIG } from '../config/aws-config.js';

class AWSDatabase {
  constructor() {
    this.client = rdsClient;
    this.config = RDS_CONFIG;
  }

  async executeStatement(sql, parameters = []) {
    try {
      console.log('Executing SQL:', sql);
      console.log('Parameters:', parameters);
      
      const command = new ExecuteStatementCommand({
        resourceArn: this.config.resourceArn,
        secretArn: this.config.secretArn,
        database: this.config.database,
        sql: sql,
        parameters: parameters,
        includeResultMetadata: true,
      });

      const result = await this.client.send(command);
      return this.formatResult(result);
    } catch (error) {
      console.error('Database error:', error);
      throw error;
    }
  }

  async batchExecuteStatement(sql, parameterSets) {
    try {
      const command = new BatchExecuteStatementCommand({
        resourceArn: this.config.resourceArn,
        secretArn: this.config.secretArn,
        database: this.config.database,
        sql: sql,
        parameterSets: parameterSets,
      });

      const result = await this.client.send(command);
      return result;
    } catch (error) {
      console.error('Batch database error:', error);
      throw error;
    }
  }

  formatResult(result) {
    if (!result.records || result.records.length === 0) {
      return [];
    }

    const columnNames = result.columnMetadata?.map(col => col.name) || [];
    
    return result.records.map(record => {
      const row = {};
      record.forEach((field, index) => {
        const columnName = columnNames[index];
        // Handle different field types
        if (field.stringValue !== undefined) {
          row[columnName] = field.stringValue;
        } else if (field.longValue !== undefined) {
          row[columnName] = field.longValue;
        } else if (field.doubleValue !== undefined) {
          row[columnName] = field.doubleValue;
        } else if (field.booleanValue !== undefined) {
          row[columnName] = field.booleanValue;
        } else if (field.isNull) {
          row[columnName] = null;
        } else {
          row[columnName] = field;
        }
      });
      return row;
    });
  }

  // Helper method to create parameter objects
  createParameter(name, value, typeHint = 'VARCHAR') {
    const param = { name };
    
    if (value === null || value === undefined) {
      param.value = { isNull: true };
    } else if (typeof value === 'string') {
      param.value = { stringValue: value };
      param.typeHint = 'VARCHAR';
    } else if (typeof value === 'number') {
      if (Number.isInteger(value)) {
        param.value = { longValue: value };
        param.typeHint = 'BIGINT';
      } else {
        param.value = { doubleValue: value };
        param.typeHint = 'DECIMAL';
      }
    } else if (typeof value === 'boolean') {
      param.value = { booleanValue: value };
      param.typeHint = 'BOOLEAN';
    } else if (value instanceof Date) {
      param.value = { stringValue: value.toISOString() };
      param.typeHint = 'TIMESTAMP';
    } else {
      param.value = { stringValue: JSON.stringify(value) };
      param.typeHint = 'VARCHAR';
    }
    
    return param;
  }

  // Generic CRUD operations
  async findMany(tableName, where = {}, orderBy = {}, include = {}) {
    let sql = `SELECT * FROM ${tableName}`;
    const parameters = [];
    
    // Add WHERE clause
    if (Object.keys(where).length > 0) {
      const whereConditions = [];
      Object.entries(where).forEach(([key, value], index) => {
        whereConditions.push(`${key} = :${key}`);
        parameters.push(this.createParameter(key, value));
      });
      sql += ` WHERE ${whereConditions.join(' AND ')}`;
    }
    
    // Add ORDER BY clause
    if (Object.keys(orderBy).length > 0) {
      const orderConditions = [];
      Object.entries(orderBy).forEach(([key, direction]) => {
        orderConditions.push(`${key} ${direction.toUpperCase()}`);
      });
      sql += ` ORDER BY ${orderConditions.join(', ')}`;
    }

    const results = await this.executeStatement(sql, parameters);
    
    // Handle includes (joins) - simplified version
    if (Object.keys(include).length > 0) {
      // For complex includes, you might need to make separate queries
      // This is a simplified approach
      for (const result of results) {
        for (const [relationName, relationConfig] of Object.entries(include)) {
          // Implement join logic based on your schema
          // This would need to be customized for each relation
        }
      }
    }
    
    return results;
  }

  async findUnique(tableName, where) {
    const results = await this.findMany(tableName, where);
    return results.length > 0 ? results[0] : null;
  }

  async create(tableName, data) {
    const columns = Object.keys(data);
    const placeholders = columns.map(col => `:${col}`);
    const parameters = columns.map(col => this.createParameter(col, data[col]));
    
    const sql = `
      INSERT INTO ${tableName} (${columns.join(', ')})
      VALUES (${placeholders.join(', ')})
      RETURNING *
    `;
    
    const results = await this.executeStatement(sql, parameters);
    return results[0];
  }

  async update(tableName, where, data) {
    const setClause = Object.keys(data).map(col => `${col} = :${col}`).join(', ');
    const whereClause = Object.keys(where).map(col => `${col} = :where_${col}`).join(' AND ');
    
    const parameters = [
      ...Object.keys(data).map(col => this.createParameter(col, data[col])),
      ...Object.keys(where).map(col => this.createParameter(`where_${col}`, where[col]))
    ];
    
    const sql = `
      UPDATE ${tableName}
      SET ${setClause}, updated_at = NOW()
      WHERE ${whereClause}
      RETURNING *
    `;
    
    const results = await this.executeStatement(sql, parameters);
    return results[0];
  }

  async delete(tableName, where) {
    const whereClause = Object.keys(where).map(col => `${col} = :${col}`).join(' AND ');
    const parameters = Object.keys(where).map(col => this.createParameter(col, where[col]));
    
    const sql = `
      DELETE FROM ${tableName}
      WHERE ${whereClause}
      RETURNING *
    `;
    
    const results = await this.executeStatement(sql, parameters);
    return results[0];
  }
}

export const awsDb = new AWSDatabase(); 