/* eslint-disable @next/next/no-img-element */
import { getEnquiryDetail } from '@/services/user';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useEffect, useState } from 'react';
import { ThreeCircles } from 'react-loader-spinner';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../ui/carousel';

dayjs.extend(relativeTime);
const imagekitTransform = (price: string) =>
  `&tr=w-600,l-text,bg-white,r-max,pa-30,fs-30,lx-30,ly-30,i-Rs.%20${price},l-end`;

const EnquiryCard = ({ data }: any) => {
  const [enquiryData, setEnquiryData] = useState<{
    shortId: string;
    buyerIntent?: string | null;
    seller: {
      businessName: string;
      phoneNumber: string;
      marketCity: string;
      marketState: string;
    };
    buyer: {
      name: string;
      phoneNumber: string;
    };
    products: {
      name: string;
      start_price: number;
      id: string;
      end_price: string;
    }[];
    media: {
      url: string;
      thumbnail: string;
      price: number;
      contentType: string;
      id: string;
      productName: string;
      setQuantity?: string | null;
    }[];
    firstDate: any;
    lastDate: any;
    textContext?: string | string[];
    mediaLink?: string[] | null;
  } | null>(null);
  const [selectedImages, setSelectedImages] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    // console.log('data lol lol', data);
    if (data) {
      setEnquiryData(data);
    } else {
      fetchCompleteData();
    }
  }, [data]);

  const fetchCompleteData = async () => {
    try {
      const enquiryCompleteData = await getEnquiryDetail(data.shortId);
      console.log('enq data', enquiryCompleteData);
      setEnquiryData(enquiryCompleteData);
    } catch (err) {
      console.log('could not fetch enquiry data', err);
    }
  };

  const toggleSelection = (obj?: any) => {
    const temp = { ...selectedImages };
    if (Object.keys(temp).length > 9) {
      return;
    }
    if (Object.hasOwn(temp, obj.id)) {
      delete temp[obj.id];
    } else {
      temp[obj.id] = obj;
    }
    setSelectedImages(temp);
  };

  useEffect(() => {
    // console.log("sI", selectedImages);
  }, [selectedImages]);

  const toDataURL = (url: string, priceText: number | string) => {
    if (url.indexOf('?') <= -1) url += '?';
    if (priceText) url += imagekitTransform(String(priceText));
    // console.log("urls", url);
    return fetch(url)
      .then((response) => response.blob())
      .then(
        (blob) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          })
      );
  };
  const dataURLtoFile = (dataurl: string, filename: string) => {
    const arr: string[] = dataurl.split(',');
    // @ts-expect-error - Regex match might be null but we know it won't be in this context
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {
      type: mime,
    });
  };

  // toDataURL(enlargeImage).then((dataUrl: string) => {
  //   console.log("Here is Base64 Url", dataUrl);
  //   var fileData = dataURLtoFile(dataUrl, "imageName.jpg");
  //   console.log("Here is JavaScript File Object", fileData);
  //   // fileArr.push(fileData);
  //   shareFile(fileData, "", "");
  // });

  const shareFile = (files: File[], title: string, text: string) => {
    if (navigator.canShare && navigator.canShare({ files: files })) {
      navigator
        .share({
          files: files,
          title,
          text,
        })
        .then(() => console.log('Share was successful.'))
        .catch((error) => {
          setLoading(false);
          console.log('Sharing failed', error);
        });
    } else {
      console.log(`Your system doesn't support sharing files.`);
    }
  };

  const shareImages = async () => {
    try {
      setLoading(true);
      const promiseArr = [];
      for (const key in selectedImages) {
        promiseArr.push(
          toDataURL(
            selectedImages[key].url,
            selectedImages[key]?.price?.toString()
          ).then(
            // @ts-expect-error - Type issues with the promise resolution
            (dataUrl: string) => {
              // console.log("Here is Base64 Url", dataUrl);
              const fileData = dataURLtoFile(dataUrl, key + '.jpg');
              // console.log("Here is JavaScript File Object", fileData);
              return Promise.resolve(fileData);
            }
          )
        );
      }
      Promise.all(promiseArr).then((data) => {
        // console.log("data", data);
        setLoading(false);
        shareFile(data, '', '');
      });
    } catch (err) {
      console.log('error in sharing ', err);
      setLoading(false);
    }
  };

  return (
    <>
      {enquiryData ? (
        <Card className="my-2 relative">
          <CardHeader>
            <CardTitle style={{ fontSize: '16px' }}>
              {/* <span style={{ fontSize: "12px", fontWeight: 100 }}>Enquiry</span> */}
              <br />
              {enquiryData?.seller?.businessName}
              {','}
              {enquiryData?.seller?.marketCity}
              <br />
              <span style={{ fontSize: '12px', fontWeight: 100 }}>
                {enquiryData?.lastDate
                  ? dayjs(enquiryData.lastDate).fromNow()
                  : 'null'}
              </span>

              <br />
              {enquiryData?.buyerIntent && (
                <a
                  href={`https://bizup.app/cart/${enquiryData?.buyerIntent}?readOnly=true`}
                  style={{
                    fontSize: '12px',
                    fontWeight: 'normal',
                    marginTop: '10px',
                    display: 'block',
                  }}
                >
                  Click here to see cart for this enquiry
                </a>
              )}
              <div style={{ position: 'absolute', right: 0, top: 0 }}>
                {Object.keys(selectedImages).length > 0 && (
                  <>
                    <Button
                      className="w-1/4 bg-lime-400 m-3"
                      onClick={shareImages}
                      style={{
                        width: '65px',
                        height: '30px',
                        fontSize: '10px',
                      }}
                    >
                      Share ({Object.keys(selectedImages).length})
                    </Button>
                    <Button
                      className="w-1/4 bg-red-900 m-3"
                      onClick={() => {
                        setSelectedImages({});
                      }}
                      style={{
                        width: '65px',
                        height: '30px',
                        fontSize: '10px',
                      }}
                    >
                      Clear
                    </Button>
                  </>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-8 p-1">
            {enquiryData?.textContext && (
              <div
                className="textContext"
                style={{
                  border: '1px solid lightblue',
                  borderLeft: 'none',
                  borderRight: 'none',
                }}
              >
                <p>Chat Info:</p>
                {typeof enquiryData?.textContext === 'string' && (
                  <p
                    style={{
                      fontSize: '12px',
                      fontWeight: 200,
                      paddingBottom: '5px',
                    }}
                  >
                    {enquiryData?.textContext}
                  </p>
                )}
                {typeof enquiryData?.textContext !== 'string' &&
                  enquiryData?.textContext?.map((item: any, index: number) => (
                    <p
                      key={index}
                      style={{
                        fontSize: '12px',
                        fontWeight: 200,
                        paddingBottom: '5px',
                      }}
                    >
                      {item}
                    </p>
                  ))}
              </div>
            )}
            {enquiryData?.mediaLink && (
              <div className="flex  relative flex-wrap">
                {enquiryData?.mediaLink?.length > 0 &&
                  enquiryData?.mediaLink?.map((item: any, index: number) => (
                    <div
                      key={'medialink' + index}
                      style={{
                        minWidth: '33.33%',
                        maxWidth: '50%',
                        maxHeight: '400px',
                      }}
                    >
                      <img
                        src={item}
                        alt={'medialink'}
                        style={{ width: '100%', maxHeight: '400px' }}
                      />
                    </div>
                  ))}
              </div>
            )}
            <div
              className="grid grid-cols-3 justify-start gap-2 "
              style={{ width: '95%' }}
            >
              {enquiryData?.products?.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-center rounded-md border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-foreground text-xs"
                >
                  <p className="no-wrap">{product.name}</p>
                </div>
              ))}
            </div>
            <div
              className="flex items-center justify-center gap-2 px-12"
              style={{ width: '100%', maxWidth: 580, position: 'relative' }}
            >
              {enquiryData?.media &&
                enquiryData?.media?.filter(
                  (item: any) => item.contentType != 'video'
                ).length > 0 && (
                  <Carousel className="" style={{ width: '100%' }}>
                    <CarouselContent>
                      {enquiryData?.media
                        ?.filter((item: any) => item.contentType != 'video')
                        .map((item) => (
                          <CarouselItem key={item.id} className="basis-1/3">
                            <img
                              src={
                                item?.contentType === 'catalog'
                                  ? item.url
                                  : item.thumbnail
                              }
                              onClick={() => toggleSelection(item)}
                              style={{
                                width: '100px',
                                height: '100px',
                                border: Object.hasOwn(selectedImages, item.id)
                                  ? '2px solid orange'
                                  : 'none',
                                filter: Object.hasOwn(selectedImages, item.id)
                                  ? 'drop-shadow(0px 0px 10px green)'
                                  : 'none',
                              }}
                              alt={item.productName}
                            />
                            <span> {item.productName} </span>
                            <br />
                            <span className="inline-block">
                              Rs. {item.price}{' '}
                            </span>
                            <br />
                            {item.setQuantity && (
                              <span className="inline-block">
                                Set Quantity: {item.setQuantity}{' '}
                              </span>
                            )}
                          </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                  </Carousel>
                )}

              {/* <div className="ml-auto font-medium">+$1,999.00</div> */}
            </div>
            {loading && (
              <div
                style={{
                  position: 'fixed',
                  top: 0,
                  bottom: 0,
                  left: 0,
                  right: 0,
                  zIndex: 1000,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  background: 'rgba(0,0,0,0.5)',
                }}
              >
                <ThreeCircles
                  visible={true}
                  height="200"
                  width="200"
                  color="#4fa94d"
                  middleCircleColor="#E9740E"
                  innerCircleColor="#ffffff"
                  outerCircleColor="#52616A"
                  ariaLabel="three-circles-loading"
                  wrapperStyle={{}}
                  wrapperClass=""
                />
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        `No data found for enquiry ${data.shortId}`
      )}
    </>
  );
};

export default EnquiryCard;
