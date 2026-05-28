const BASE_URL = 'http://localhost:8080';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include', // refreshToken 쿠키 자동 포함
    ...options,
  });
  const body = await res.json();
  if (body.result !== 'SUCCESS') {
    throw new Error(body.message || '요청에 실패했습니다.');
  }
  return body.data;
}

export function login(email, password) {
  return request('/api/auth/login/local', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function signup(email, nickname, password) {
  return request('/api/auth/signup/local', {
    method: 'POST',
    body: JSON.stringify({ email, nickname, password }),
  });
}

export function verifyEmail(email, code) {
  return request('/api/auth/verify/email', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
}

export function logout() {
  return request('/api/auth/logout', { method: 'POST' });
}

export function refreshAccessToken() {
  return request('/api/auth/refresh', { method: 'POST' });
}

export function oauthCallback(provider, code) {
  return request(`/api/auth/oauth2/callback/${provider}`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

// 카카오 OAuth 인가 페이지로 이동하기 전에 provider를 저장해두고 리다이렉트
export function redirectToKakaoLogin() {
  sessionStorage.setItem('pendingOAuthProvider', 'kakao');
  window.location.href = `${BASE_URL}/api/auth/oauth2/authorization/kakao`;
}
