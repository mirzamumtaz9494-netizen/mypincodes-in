import type { APIRoute } from 'astro';
import {
  getPincodeData,
  normalizeOfficeType,
  isValidOfficeCoordinate
} from '../../../utils/postalData';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const pin = url.searchParams.get('pin');

  if (!pin || !/^\d{6}$/.test(pin)) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Invalid or missing PIN code. Must be a 6-digit number.'
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      }
    );
  }

  const data = await getPincodeData(pin);

  if (!data) {
    return new Response(
      JSON.stringify({
        success: false,
        error: `No postal records found for PIN code ${pin}.`
      }),
      {
        status: 404,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      }
    );
  }

  const cleanedOffices = (data.offices || []).map((off) => {
    const validCoord = isValidOfficeCoordinate(off.lat, off.lng, data.state, data.district);
    return {
      name: off.name,
      type: normalizeOfficeType(off.type, off.name),
      delivery: off.delivery,
      lat: validCoord ? off.lat : null,
      lng: validCoord ? off.lng : null
    };
  });

  return new Response(
    JSON.stringify({
      success: true,
      pincode: data.pincode,
      district: data.district,
      state: data.state,
      circle: data.circle,
      division: data.division,
      region: data.region,
      officesCount: cleanedOffices.length,
      offices: cleanedOffices
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400'
      }
    }
  );
};
