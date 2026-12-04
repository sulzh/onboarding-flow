import { http, HttpResponse } from 'msw';

import { validProfileDetails } from '../fixtures/profileDetails';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

console.log('[MSW] API base URL:', API_BASE_URL);

export const handlers = [
  http.get(`${API_BASE_URL}/corporation-number/:number`, ({ params }) => {
    const { number } = params;

    console.log('[MSW] GET corporation-number:', number);

    if (number === validProfileDetails.corporationNumber) {
      return HttpResponse.json({
        corporationNumber: number,
        valid: true,
      });
    }

    return HttpResponse.json({
      valid: false,
      message: 'Invalid corporation number',
    });
  }),

  http.post(`${API_BASE_URL}/profile-details`, async ({ request }) => {
    console.log('[MSW] POST profile-details:', await request.json());

    return new HttpResponse(null, {
      status: 200,
    });
  }),
];
