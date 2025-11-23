import superfetch from "../fetch";
// Commented out unused imports
// import { prisma } from "../prisma";
// import { hash, compare } from "bcryptjs";

/**
 * Service for user-related operations using Prisma
 */

export function foLogin(phoneNumber: string, password: string): Promise<any> {
  const url = process.env.NEXT_PUBLIC_BIZUP_API_URL + "/api/fo/login";
  return new Promise((resolve, reject) => {
    superfetch(url, {
      method: "POST",
      body: {
        phoneNumber,
        password,
      },
    })
      .then((result: any) => {
        if (
          result &&
          result.message.toLowerCase() === "success" &&
          result.data
        ) {
          resolve(result.data);
        } else {
          reject(result);
          // some other status code other than 200
          //   console.log("some error occured in api");
        }
      })
      .catch((err) => {
        // console.log("api failed");
        reject(err);
      });
  });
}

export function login(phoneNumber: string, token: string): Promise<any> {
  const url = process.env.NEXT_PUBLIC_BIZUP_API_URL + "/api/auth/login";
  return new Promise((resolve, reject) => {
    superfetch(url, {
      method: "POST",
      body: {
        phoneNumber,
        token,
      },
    })
      .then((result: any) => {
        if (
          result &&
          result.message.toLowerCase() === "success" &&
          result.data
        ) {
          resolve(result.data);
        } else {
          reject(result);
          // some other status code other than 200
          //   console.log("some error occured in api");
        }
      })
      .catch((err) => {
        // console.log("api failed");
        reject(err);
      });
  });
}
