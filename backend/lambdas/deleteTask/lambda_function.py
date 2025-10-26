# backend/lambdas/deleteTask/lambda_function.py
import boto3
import json

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('MatrixTODO-Tasks')

def lambda_handler(event, context):
    try:
        # Get user ID and task ID
        user_id = event['requestContext']['authorizer']['claims']['sub']
        task_id = event['pathParameters']['taskId']
        
        # Delete task
        table.delete_item(
            Key={'userId': user_id, 'taskId': task_id}
        )
        
        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'DELETE,OPTIONS'
            },
            'body': json.dumps({'message': 'Task deleted successfully'})
        }
    
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': str(e)})
        }
