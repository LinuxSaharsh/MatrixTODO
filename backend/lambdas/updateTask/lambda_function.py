# backend/lambdas/updateTask/lambda_function.py
import boto3
import json
from datetime import datetime

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('MatrixTODO-Tasks')

def lambda_handler(event, context):
    try:
        # Get user ID and task ID
        user_id = event['requestContext']['authorizer']['claims']['sub']
        task_id = event['pathParameters']['taskId']
        
        # Parse updates
        body = json.loads(event['body'])
        
        # Build update expression
        update_expr = "SET updatedAt = :updated"
        expr_values = {':updated': int(datetime.now().timestamp())}
        
        if 'title' in body:
            update_expr += ", title = :title"
            expr_values[':title'] = body['title']
        
        if 'priority' in body:
            update_expr += ", priority = :priority"
            expr_values[':priority'] = body['priority']
        
        if 'dueDate' in body:
            update_expr += ", dueDate = :dueDate"
            expr_values[':dueDate'] = body.get('dueDate')
        
        if 'completed' in body:
            update_expr += ", completed = :completed"
            expr_values[':completed'] = body['completed']
        
        if 'overdueReason' in body:
            update_expr += ", overdueReason = :overdueReason"
            expr_values[':overdueReason'] = body.get('overdueReason')
        
        # Update task
        response = table.update_item(
            Key={'userId': user_id, 'taskId': task_id},
            UpdateExpression=update_expr,
            ExpressionAttributeValues=expr_values,
            ReturnValues='ALL_NEW'
        )
        
        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'PUT,OPTIONS'
            },
            'body': json.dumps(response['Attributes'], default=str)
        }
    
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': str(e)})
        }

