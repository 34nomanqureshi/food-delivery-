from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return Response(
            {
                'success': False,
                'message': 'An unexpected server error occurred.',
                'errors': {'detail': str(exc)},
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    errors = response.data
    message = 'Request failed'
    if isinstance(errors, dict):
        if 'detail' in errors:
            message = str(errors['detail'])
        else:
            message = 'Validation failed'
    elif isinstance(errors, list) and errors:
        message = str(errors[0])

    response.data = {
        'success': False,
        'message': message,
        'errors': errors,
    }
    return response
