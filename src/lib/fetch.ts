import superagent from 'superagent';
import { toast } from 'react-toastify';

declare let window: any;

enum AppType {
  BIZUP_CHAT = 'bizupChat',
  SALESMAN = 'salesman',
  BUYERCRM = 'buyer-crm',
}

interface HeaderElement {
  'Content-Type'?: string;
  Authorization?: string;
  source?: AppType;
  noAuth?: boolean;
  [key: string]: string | AppType | boolean | undefined;
}

interface BaseOptions {
  method: string;
  headers: HeaderElement;
  body?: any;
}

/**
 * Refresh token function for handling expired tokens
 */
function refreshToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    const user =
      (window &&
        localStorage.getItem('bizupAPIUserInfo') !== null &&
        JSON.parse(localStorage.getItem('bizupAPIUserInfo') || '')) ||
      false;
    if (user) {
      const data = {
        refreshToken: `JWT ${user.refreshToken}`,
      };

      superagent
        .post(`${process.env.NEXT_PUBLIC_BIZUP_API_URL}/api/auth/refresh`)
        .set('Content-Type', 'application/json')
        .set('Cache-Control', 'no-cache')
        .set('Pragma', 'no-cache')
        .set('Expires', '0')
        .send(data)
        .end((err: any, response: any) => {
          if (err) {
            handleError(err);
            reject('Token refresh failed');
            return;
          }
          localStorage.setItem(
            'bizupAPIUserInfo',
            JSON.stringify(response.body?.data)
          );
          resolve('success');
        });
    } else {
      reject('Undefined user info');
    }
  });
}

/**
 * Handle errors from API requests
 */
function handleError(error: any): void {
  console.log(error);
  if (window) {
    localStorage.removeItem('bizupUserInfo');
    localStorage.removeItem('bizupAPIUserInfo');
  }
}

/**
 * Get request headers with authentication if available
 */
function getRequestHeaders(
  request_headers: HeaderElement | null
): HeaderElement {
  const headers: HeaderElement = { 'Content-Type': 'application/json' };
  if (request_headers?.noAuth) {
    return headers;
  }
  if (typeof window !== 'undefined') {
    const user =
      (window &&
        localStorage.getItem('bizupAPIUserInfo') !== null &&
        localStorage.getItem('bizupAPIUserInfo') !== 'undefined' &&
        JSON.parse(localStorage.getItem('bizupAPIUserInfo') || '')) ||
      false;

    if (user) {
      headers['Authorization'] = 'JWT ' + user?.accessToken;
      headers['source'] = AppType.BIZUP_CHAT;
    }
  }

  //   let stored = getLang();
  //   headers["accept-language"] = stored;
  return headers;
}

interface FetchOptions extends Partial<BaseOptions> {
  headers?: HeaderElement;
  addLanguageParamGet?: boolean;
}

/**
 * Override default fetch using superagent
 * @param {string} baseUrl api url
 * @param {FetchOptions} options options for api call
 * @param {HeaderElement} request_headers headers used in next.js SSR api call
 * @param {boolean} timeout whether to use timeout
 */
export default function superfetch(
  baseUrl: string,
  options: FetchOptions | null = null,
  request_headers: HeaderElement | null = null
  // _timeout: boolean = true
): Promise<any> {
  return new Promise((fulfill, reject) => {
    const baseOptions: BaseOptions = {
      method: 'get',
      headers: getRequestHeaders(request_headers),
    };
    const baseHeaders = baseOptions.headers;

    if (options != null && options.headers)
      Object.assign(baseHeaders, options.headers);
    if (typeof options === 'object') Object.assign(baseOptions, options);
    baseOptions.headers = baseHeaders;

    // Create request object based on method
    let request: any; // Using any instead of superagent.SuperAgentRequest due to missing type definitions
    const method = baseOptions.method.toLowerCase();

    switch (method) {
      case 'post':
        request = superagent.post(baseUrl);
        break;
      case 'put':
        request = superagent.put(baseUrl);
        break;
      case 'patch':
        request = superagent.patch(baseUrl);
        break;
      case 'delete':
        request = superagent.delete(baseUrl);
        break;
      default:
        request = superagent.get(baseUrl);
    }

    // Set headers
    Object.keys(baseOptions.headers).forEach((key) => {
      if (baseOptions.headers[key]) {
        request.set(key, String(baseOptions.headers[key]));
      }
    });

    // Handle different body types
    if (baseOptions.body) {
      if (baseOptions.body instanceof FormData) {
        // Superagent handles FormData automatically
        request.send(baseOptions.body);
      } else if (typeof baseOptions.body === 'string') {
        request.send(baseOptions.body);
      } else {
        request.send(baseOptions.body);
      }
    }

    // Send the request
    request.end((err: any, response: any) => {
      if (err) {
        if (err.status === 304) {
          fulfill(err.response?.body);
        } else {
          if (window) {
            if (err.status === 401) {
              // TRYING TO REFRESH TOKEN
              refreshToken()
                .then(() => {
                  // RETRYING REQUEST ONCE MORE
                  superfetch(baseUrl, options)
                    .then((res) => {
                      fulfill(res);
                    })
                    .catch((er: any) => {
                      toast.error('invalid credentials, please login again');
                      reject(er);
                    });
                })
                .catch((e: any) => {
                  toast.error(e);
                  reject(e);
                });
            } else {
              toast.error(err.message || 'Request failed');
              reject(err);
            }
          } else {
            toast.error(err.message || 'Request failed');
            reject(err);
          }
        }
      } else if (response) {
        fulfill(response.body);
      } else {
        reject(new Error('No response received'));
      }
    });
  });
}
