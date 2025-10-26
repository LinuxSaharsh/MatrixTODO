# backend/lambdas/moveTask/lambda_function.py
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
        
        # Parse new priority
        body = json.loads(event['body'])
        new_priority = body['priority']
        
        # Update task priority
        response = table.update_item(
            Key={'userId': user_id, 'taskId': task_id},
            UpdateExpression="SET priority = :priority, updatedAt = :updated",
            ExpressionAttributeValues={
                ':priority': new_priority,
                ':updated': int(datetime.now().timestamp())
            },
            ReturnValues='ALL_NEW'
        )
        
        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'PATCH,OPTIONS'
            },
            'body': json.dumps(response['Attributes'], default=str)
        }
    
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': str(e)})
        }
