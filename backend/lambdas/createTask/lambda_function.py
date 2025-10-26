# backend/lambdas/createTask/lambda_function.py
import boto3
import json
import uuid
from datetime import datetime
from decimal import Decimal

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('MatrixTODO-Tasks')

def lambda_handler(event, context):
    try:
        # Parse request body
        body = json.loads(event['body'])
        
        # Get user ID from Cognito authorizer
        user_id = event['requestContext']['authorizer']['claims']['sub']
        
        # Create task object
        task_id = str(uuid.uuid4())
        timestamp = int(datetime.now().timestamp())
        
        task = {
            'userId': user_id,
            'taskId': task_id,
            'title': body['title'],
            'priority': body['priority'],
            'dueDate': body.get('dueDate'),
            'completed': False,
            'overdueReason': None,
            'createdAt': timestamp,
            'updatedAt': timestamp
        }
        
        # Insert into DynamoDB
        table.put_item(Item=task)
        
        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            'body': json.dumps(task, default=str)
        }
    
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': str(e)})
        }
