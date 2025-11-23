/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";



import { ThreeCircles } from "react-loader-spinner";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);


const TransactionCard = ({ data }: any) => {
  const [transactionData] = useState<{
    _id: string;
    buyintentId: string | null;
    user_id: string | null;
    wallet_id: string | null;
    seller: {
      businessName: string;
      phoneNumber: string;
      marketCity?: string;
      marketState?: string;
    };
    buyer: {
      name?: string;
      phoneNumber?: string;
    };
    buyintent: {
      cartItems: {
        _id: string;
        DriveLink: string;
        title: string;
        priceText: string;
        setQuantity: number;
        quantity: number;
        totalPrice: number;
      }[];
      bookingAmount: number;
      createdAt: any;
      updatedAt: any;
    };
  } | null>(data);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [loading] = useState<boolean>(false);

  useEffect(() => {
    console.log("data lol lol", data);
    let total = 0;
    let totalItems = 0;
    if (data) {
      data?.buyintent?.cartItems?.forEach((item: any) => {
        total += item?.totalPrice;
        totalItems += (item?.quantity * item.setQuantity);
      });
      setTotalAmount(total);
      setTotalItems(totalItems);
    }
  }, [data]);

  return (
    <>
      {transactionData ? (
        <Card className="my-2 relative">
          <CardHeader>
            <CardTitle style={{ fontSize: "16px" }}>
              {/* <span style={{ fontSize: "12px", fontWeight: 100 }}>Enquiry</span> */}
              <br />
              {transactionData?.seller?.businessName}
              {","}
              {transactionData?.seller?.marketCity}
              <br />
              <span style={{ fontSize: "14px", fontWeight: 100 }}>
                Total: Rs. {totalAmount}, Items: {totalItems}
                <br />
                Booking Amount: Rs. {transactionData?.buyintent?.bookingAmount}
              </span>
              <br />
              <span style={{ fontSize: "12px", fontWeight: 100 }}>
                {dayjs(transactionData?.buyintent?.updatedAt).toString()} - ({transactionData?.buyintent?.updatedAt
                  ? dayjs(transactionData?.buyintent?.updatedAt).fromNow()
                  : "null"})
              </span>
              {/* {transactionData?.buyintentId && (
                <a
                  href={`https://bizup.app/cart/${transactionData?.buyintentId}?readOnly=true`}
                  style={{
                    fontSize: "12px",
                    fontWeight: "normal",
                    marginTop: "10px",
                    display: "block",
                  }}
                >
                  Click here to see cart for this enquiry
                </a>
              )} */}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-8 p-1">
            <div
              className="flex items-center justify-center gap-2 px-12"
              style={{ width: "100%", maxWidth: 580, position: "relative" }}
            >
              {transactionData?.buyintent?.cartItems && (
                <Carousel className="" style={{ width: "100%" }}>
                  <CarouselContent>
                    {transactionData?.buyintent?.cartItems.map((item) => (
                      <CarouselItem key={item._id} className="basis-1/3">
                        <img
                          src={item?.DriveLink}
                          style={{
                            width: "100px",
                            height: "100px",
                            border: "none",
                            filter: "none",
                          }}
                          alt={item.title}
                        />
                        <span> Total: {item.totalPrice} </span>
                        <br />
                        <span className="inline-block">
                          Rs. {item.priceText}{" "}
                        </span>
                        <br />
                        <span className="inline-block">
                          Sets: {item.quantity}
                        </span>
                        <br />
                        <span className="inline-block">
                          Quantity: {item.setQuantity}{" "}
                        </span>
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
                  position: "fixed",
                  top: 0,
                  bottom: 0,
                  left: 0,
                  right: 0,
                  zIndex: 1000,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  background: "rgba(0,0,0,0.5)",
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

export default TransactionCard;
