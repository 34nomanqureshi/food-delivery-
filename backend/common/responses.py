from rest_framework.response import Response
from rest_framework import status


def success_response(data=None, message='Operation successful', status_code=status.HTTP_200_OK):
    return Response(
        {
            'success': True,
            'message': message,
            'data': {} if data is None else data,
        },
        status=status_code,
    )


def error_response(message='Operation failed', errors=None, status_code=status.HTTP_400_BAD_REQUEST):
    return Response(
        {
            'success': False,
            'message': message,
            'errors': {} if errors is None else errors,
        },
        status=status_code,
    )
