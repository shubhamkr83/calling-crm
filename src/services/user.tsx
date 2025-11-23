// import { error } from "console";

export interface SearchInterface {
  searchQuery?: string;
  seller?: string;
  minPrice?: string;
  maxPrice?: string;
  market?: string; // TODO rename to city
  product?: string;
  imageVector?: any;
  priorityOnly: boolean;
  priceOnly: boolean;
  suitable_for?: string;
  offset?: number;
  limit?: number;
}

export const getToken = async (magicLink?: string) => {
  try {
    if (
      typeof magicLink !== 'string' ||
      (sessionStorage.getItem('supply-auth') &&
        typeof sessionStorage.getItem('supply-auth') === 'string' &&
        typeof JSON.parse(sessionStorage.getItem('supply-auth') || '') ===
          'object')
    ) {
      const data = JSON.parse(sessionStorage.getItem('supply-auth') || '');

      return `JWT ${data?.accessToken}`;
    } else {
      const data = await getTokenFromMagicLink(magicLink);
      console.log('api data', data);
      sessionStorage.setItem('supply-auth', JSON.stringify(data));
      console.log(data);
      return `JWT ${data?.accessToken}`;
    }
  } catch (err) {
    console.log('Invalid MagicLink or token not available in session', err);
    sessionStorage.removeItem('supply-auth');
    return Promise.reject(err);
  }
};

export const getTokenFromMagicLink = async (magicLink: string) => {
  try {
    const res = await fetch(
      `https://api.bizup.app/v1/admin/login/magiclink?link=${magicLink}`
    );
    const data = await res.json();

    console.log('auth info', data?.data);
    return data?.data;
  } catch (err) {
    console.log('Authentication failed', err);
    return Promise.reject(err);
  }
};

// http://localhost:3000/v1/admin/login/magiclink?link=5b280af8-7351-47db-aadc-14a2e2b76bf5
export const getUser = async (userId: string) => {
  const res = await fetch(`https://api.bizup.app/v1/user/details/${userId}`, {
    headers: {
      Authorization: await getToken(),
    },
  });
  const data = await res.json();

  //   console.log("data", data?.data);
  return data?.data?.userDetail;
};

export const getUserEnquiries = async (userId: string) => {
  const res = await fetch(
    `https://api.bizup.app/v1/admin/enquiries/${userId}`,
    {
      headers: {
        Authorization: await getToken(),
      },
    }
  );
  const data = await res.json();

  // console.log("data", data?.data);
  return data?.data?.result;
};

export const getUserSuccessfulTransactions = async (userId: string) => {
  const res = await fetch(
    `https://api.bizup.app/v1/admin/transactions/${userId}`,
    {
      headers: {
        Authorization: await getToken(),
      },
    }
  );
  const data = await res.json();

  // console.log("data", data?.data);
  return data?.data?.result;
};

export const getAllProducts = async () => {
  const res = await fetch(`https://api.bizup.app/v1/admin/products`, {
    headers: {
      Authorization: await getToken(),
    },
  });
  const data = await res.json();

  // console.log("data", data?.data);
  return data?.data;
};

export const getEnquiryDetail = async (shortId: string) => {
  const res = await fetch(`https://api.bizup.app/v1/user/enquiry/${shortId}`, {
    headers: {
      Authorization: await getToken(),
    },
  });
  const data = await res.json();

  // console.log("dataset", data?.data);
  return data?.data;
};

export const getSellerList = async () => {
  const url = `https://api.bizup.app/v1/admin/seller/list?dp=1`;
  const res = await fetch(url, {
    headers: {
      Authorization: await getToken(),
    },
  });
  const data = await res.json();

  console.log('seller dataset', data?.data);
  const newData = data?.data.filter((ds: any) => !ds?.deprioritisation_status);

  console.log('new list ', newData);
  return newData;
};

export const searchCatalog = (data: SearchInterface | null) => {
  const {
    searchQuery,
    seller,
    minPrice,
    maxPrice,
    product,
    market,
    imageVector,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    priorityOnly,
    priceOnly,
    suitable_for,
    offset = 0,
    limit = 10,
  } = data || {};
  return new Promise((resolve, reject) => {
    let url = `https://api.bizup.app/v1/admin/catalog_all?limit=${limit}&offset=${offset}&gs=1`;
    // if (priorityOnly) url += `&gs=1`;
    if (priceOnly) url += `&priceOnly=1`;
    if (searchQuery) url += `&q=${searchQuery}`;
    if (seller) url += `&seller=${seller}`;
    if (minPrice) url += `&minPrice=${minPrice}`;
    if (maxPrice) url += `&maxPrice=${maxPrice}`;
    if (product) url += `&product=${product}`;
    if (market) url += `&city=${market}`;
    if (suitable_for) url += `&suitable_for=${suitable_for}`;
    getToken().then((token) => {
      fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify({ vector_field: imageVector }),
      })
        .then((res) => {
          res.json().then((data) => {
            resolve(data.data);
          });
        })
        .catch((err) => {
          console.log('error', err);
          reject(err);
        });
    });
  });
};

export const tokenizeImage = async (imageB64: string) => {
  const url = `
  https://api.bizup.app/v1/videos/tokenize/image`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: await getToken(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url: imageB64,
    }),
  });
  const data = await res.json();

  console.log('image tokenized', data?.data.result);
  return data?.data?.result;
};

export const changeKam = async (data: any) => {
  const res = await fetch(`https://api.bizup.app/events/buyer-update-kam`, {
    method: 'POST',
    headers: {
      Authorization: await getToken(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  const response = await res.json();
  return response;
};

export const postNotes = async (data: any) => {
  const res = await fetch(`https://api.bizup.app/events/post-buyer-notes`, {
    method: 'POST',
    headers: {
      Authorization: await getToken(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  const response = await res.json();
  return response;
};

export const getNotes = async (phone: string) => {
  try {
    const token = await getToken(); // Assuming getToken() is an async function
    const res = await fetch(
      `https://api.bizup.app/events/get-buyer-notes?phone=${phone}`,
      {
        method: 'GET',
        headers: {
          Authorization: token,
          'Content-Type': 'application/json',
        },
      }
    );
    const response = await res.json();
    console.log('response', response);
    return response;
  } catch (error) {
    console.error('Error fetching notes:', error);
    throw error; // Propagate the error upwards
  }
};
