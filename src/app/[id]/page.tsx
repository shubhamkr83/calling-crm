/* eslint-disable react-hooks/exhaustive-deps */
'use client';
import EnquiryCard from '@/components/Enquiry/card';
import SearchPage from '@/components/Search/search';
import TransactionCard from '@/components/Transaction/card';
import Header from '@/components/header';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  getAllProducts,
  getNotes,
  getSellerList,
  getToken,
  getUser,
  getUserEnquiries,
  getUserSuccessfulTransactions,
} from '@/services/user';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { use, useEffect, useState } from 'react';

export default function BuyerProfile(props: {
  params: Promise<{ id: string }>;
}) {
  const params = use(props.params);

  const { id } = params;

  const [userData, setUserData] = useState<any>(null);
  const [userEnquiries, setUserEnquiries] = useState<any>(null);
  const [userTransactions, setUserTransactions] = useState<any>(null);
  const [sellerList, setSellerList] = useState<any>(null);
  const [productList, setProductList] = useState<any>(null);
  // const [notes, setNotes] = useState<string>('');
  const [buyerNotes, setBuyerNotes] = useState<string>('');
  // const [isOpen, setIsOpen] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  useEffect(() => {
    console.log(token);
    if (token) {
      getToken(token).then(() => {
        console.log('we have login ..........');
        if (id) {
          getUserFlow();
          getSuccesfullTransactions();
          getEnquiries();
          getProducts();
          getSellers();
        }
      });
    } else {
      router.push('/4/0/4');
    }
  }, []);

  const getUserFlow = async () => {
    const user = await getUser(id);
    setUserData(user);
    const res = await getBuyerNotes(user?.phoneNumber.substr(-10));
    setBuyerNotes(res?.data?.data);
    return user;
  };
  const getBuyerNotes = async (phone: string) => {
    const notes = await getNotes(phone);
    return notes;
  };
  const getEnquiries = async () => {
    const enq = await getUserEnquiries(id);
    setUserEnquiries(enq);
    // console.log(enq);
  };

  const getSuccesfullTransactions = async () => {
    const transactions = await getUserSuccessfulTransactions(id);
    setUserTransactions(transactions);
    // console.log(enq);
  };

  const getSellers = async () => {
    const sellers = await getSellerList();
    setSellerList(
      sellers.map((seller: any) => {
        seller.label = `${seller.businessName}`;
        seller.value = seller._id;
        return seller;
      })
    );
  };

  const getProducts = async () => {
    const products = await getAllProducts();
    setProductList(
      products.map((product: any) => {
        product.label = product.name;
        product.value = product._id;
        return product;
      })
    );
    // console.log("Sellers", sellers);
  };
  // const handleKamChange = async (phone: string, notes: string) => {
  //   const res = await postNotes({ phone: phone, notes: notes });
  //   if (res.status === 200) {
  //     setBuyerNotes(notes);
  //     // setNotes('');
  //     changeKam({ phone: [phone] });
  //   }
  //   setIsOpen(!isOpen);
  // };
  return (
    <>
      <Header userData={userData} />
      <main
        className="flex  flex-col items-center justify-between p-2 pt-24"
        style={{ maxWidth: 600, margin: 'auto' }}
      >
        <div className="z-10 w-full items-center justify-between font-mono text-sm lg:flex ">
          <div>
            <h2 className="text-3xl font-bold">Notes:</h2>
            <p>{buyerNotes}</p>
          </div>
        </div>
        <div className="z-10 w-full items-center justify-between font-mono text-sm lg:flex ">
          {/* {userData && (
          <Card>
            <CardHeader>
              <CardTitle>{userData.name}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-8">
              <div className="flex items-center gap-4">
                <Avatar className="hidden h-9 w-9 sm:flex">
                  <AvatarImage src="/avatars/01.png" alt="Avatar" />
                  <AvatarFallback>{userData.name}</AvatarFallback>
                </Avatar>
                <div className="grid gap-1">
                  <p className="text-sm font-medium leading-none">
                    mobile - {userData.phoneNumber}
                  </p>
                  <p className="text-sm font-medium leading-none">
                    address if present
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )} */}
          <Accordion
            type="single"
            collapsible
            defaultValue="item-1"
            className="w-full"
          >
            {userTransactions && (
              <AccordionItem
                value="item-1"
                key="item-1"
                style={{ maxWidth: '600px' }}
              >
                <AccordionTrigger>Transactions</AccordionTrigger>
                <AccordionContent>
                  {userTransactions.map((transaction: any) => (
                    <TransactionCard
                      key={transaction.id}
                      data={transaction}
                    ></TransactionCard>
                  ))}
                </AccordionContent>
              </AccordionItem>
            )}
            <AccordionItem
              value="item-2"
              key="item-2"
              style={{ maxWidth: '600px' }}
            >
              <AccordionTrigger>Enquiries</AccordionTrigger>
              <AccordionContent>
                {userEnquiries &&
                  userEnquiries.map((enq: any) => (
                    <EnquiryCard key={enq.id} data={enq}></EnquiryCard>
                  ))}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3" key="item-3">
              <AccordionTrigger>Search</AccordionTrigger>
              <AccordionContent>
                <SearchPage sellerList={sellerList} productList={productList} />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <div className="m-10"></div>
        </div>
        <div className="fixed bottom-1 right-1 z-10">
          <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
            <Link href="/kacchabill?token=5b280af8-7351-47db-aadc-14a2e2b76bf5">
              Create Bill
            </Link>
          </button>
        </div>
        {/* commented because kartik's experiment is over */}
        {/* {token=='8894b149-d58a-49a1-b2d4-b4bf452b31e5' && <div className="fixed bottom-1 left-1 z-10">
       
        <Popover open={isOpen} onOpenChange={(open) => setIsOpen(open)}>
        <PopoverTrigger className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">Change Kam</PopoverTrigger>
        <PopoverContent>
          
            <label htmlFor="notes">Note:</label>
            <textarea value={notes} rows={5} onChange={(e) => setNotes(e.target.value)} />
             <button className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded" onClick={() => handleKamChange(userData.phoneNumber, notes)} disabled={!notes}>Submit</button>
      
        </PopoverContent>
      </Popover>

      </div>} */}
      </main>
    </>
  );
}
