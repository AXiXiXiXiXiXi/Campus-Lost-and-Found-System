from django.shortcuts import render
from django.views import defaults
from django.views.csrf import csrf_failure as django_csrf_failure


def _is_admin_path(request):
    return request.path_info == '/admin' or request.path_info.startswith('/admin/')


def _page(status, title, message):
    # An error page must also render when the database or session is unavailable.
    return render(None, 'lostfound/request_error.html', {
        'status': status, 'error_title': title, 'error_message': message,
    }, status=status)


def bad_request(request, exception):
    if _is_admin_path(request):
        return defaults.bad_request(request, exception)
    return _page(400, '请求无法处理', '请返回首页后重新操作。')


def permission_denied(request, exception):
    if _is_admin_path(request):
        return defaults.permission_denied(request, exception)
    return _page(403, '无法访问此页面', '请核对账号权限，或联系学校管理员。')


def page_not_found(request, exception):
    if _is_admin_path(request):
        return defaults.page_not_found(request, exception)
    return _page(404, '页面未找到', '这个链接可能已失效。请返回首页继续浏览。')


def server_error(request):
    if _is_admin_path(request):
        return defaults.server_error(request)
    return _page(500, '系统暂时无法处理请求', '请稍后重试。')


def csrf_failure(request, reason=''):
    if _is_admin_path(request):
        return django_csrf_failure(request, reason=reason)
    return _page(403, '表单验证未通过', '请重新打开表单后再提交。')
