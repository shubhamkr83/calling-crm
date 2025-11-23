// import { getToken } from "./user";

export const fetchOrderDetails = async (orderNumber: string) => {
  const url = `https://api.bizup.app/v1/service/order/${orderNumber}/details`;
  try {
    const res = await fetch(url, {});
    const data = await res.json();

    return data.data;
  } catch (err) {
    console.log(err);
    return Promise.reject(err);
  }
};

export const sendOrderFeedback = async (orderNumber: string, formData: any) => {
  const url = `https://api.bizup.app/v1/service/order/${orderNumber}/feedback`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });
    const data = await res.json();

    return data.data;
  } catch (err) {
    console.log(err);
    return Promise.reject(err);
  }
};
