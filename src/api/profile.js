import { authRequest } from './client.js';

export function getProfile() {
  return authRequest('/api/users/profile');
}

export function updateProfile(data) {
  return authRequest('/api/users/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
