const BASE_URL = 'http://localhost:8080';
const TOKEN_KEY = 'accessToken';

async function doFetch(path, options, token) {
  const isFormData = options.body instanceof FormData;
  const { headers: extraHeaders, ...restOptions } = options;
  return fetch(`${BASE_URL}${path}`, {
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...extraHeaders,
    },
    credentials: 'include',
    ...restOptions,
  });
}

async function parseBody(res) {
  const body = await res.json();
  if (body.result !== 'SUCCESS') throw new Error(body.message || '요청에 실패했습니다.');
  return body.data;
}

// 인증이 필요한 모든 API 호출에 사용하는 공용 함수.
// 401 응답 시 refreshToken 쿠키로 액세스 토큰을 자동 갱신하고 재시도한다.
// 갱신도 실패하면 auth:logout 이벤트를 발행하여 App에서 로그아웃 처리한다.
export async function authRequest(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await doFetch(path, options, token);

  if (res.status !== 401) return parseBody(res);

  // 액세스 토큰 만료 → 리프레시 시도
  try {
    const refreshRes = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    const refreshBody = await refreshRes.json();
    if (refreshBody.result !== 'SUCCESS') throw new Error();

    const newToken = refreshBody.data.accessToken;
    localStorage.setItem(TOKEN_KEY, newToken);

    // 원래 요청 재시도
    const retry = await doFetch(path, options, newToken);
    return parseBody(retry);
  } catch (_) {
    localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event('auth:logout'));
    throw new Error('세션이 만료되었습니다. 다시 로그인해주세요.');
  }
}
