import { authRequest } from './client.js';

export function groupActivities(rawText, files) {
  const formData = new FormData();
  if (rawText) formData.append('rawText', rawText);
  if (files) files.forEach(({ file }) => formData.append('files', file));
  return authRequest('/api/step1/group', { method: 'POST', body: formData });
}

export function recommendActivities(question, experienceIds) {
  return authRequest('/api/step5/recommend', {
    method: 'POST',
    body: JSON.stringify({ question, experienceIds }),
  });
}

export function generateEssay(question, experienceIds, targetLength = 500, tone = 'FORMAL') {
  return authRequest('/api/step6/essay', {
    method: 'POST',
    body: JSON.stringify({ question, experienceIds, targetLength, tone }),
  });
}
