import downloadjs from 'downloadjs';
export const handleDownloadImage = async (details: any) => {
  try {
    // Replace with your actual API endpoint and request body
    const response = await fetch('https://api.bizup.app/v1/service/create-kaccha-bill', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(details),
    });
    const data = await response.json();

    // Extract the image base64 string from the API response
    const imageBase64 = data?.data?.image;
    if(!imageBase64) {
      alert(data.message)
      return
    }
    // Download the image from downloadjs
    const date = new Date().toLocaleDateString("en-US");
    downloadjs('data:image/jpeg;base64,'+imageBase64, 'kaccha-bill-'+date+details?.buyerName+'.png', 'image/png');
  } catch (error) {
    console.error('Error downloading image:', error);
  }
};
