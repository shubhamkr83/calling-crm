import superfetch from "@/lib/fetch";

export const getUserEnquiries = async (userId: string) => {
  const data = await superfetch(
    `https://api.bizup.app/v1/admin/enquiries/${userId}`
  );

  //   console.log("data", data?.data);
  return data?.data?.result;
};
