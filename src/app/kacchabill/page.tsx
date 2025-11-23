'use client';
import { getAllProducts, getSellerList, getToken } from '@/services/user';
import html2canvas from 'html2canvas';
import { useRouter, useSearchParams } from 'next/navigation';
import random from 'random';
import { useEffect, useRef, useState } from 'react';
import { clothingMap } from './deadweight';
import Dropdown from './dropdown';
interface Items {
  name: string;
  price: number;
  quantity: number;
}
export default function Kacchabill() {
  const [name, setName] = useState<string>('');
  const [buyerPhoneNumber, setBuyerPhoneNumber] = useState<string>('');
  const [sellerName] = useState<string>('');
  const [sellerPhoneNumber] = useState<string>('');
  const [Items, setItem] = useState<Items[]>([]);
  const [subTotal, setSubTotal] = useState<number>(0);
  const [tax, setTax] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [productName, setProductName] = useState<string>('');
  const [price, setPrice] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(0);
  const [productList, setProductList] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [sellerList, setSellerList] = useState<any>(null);
  const [estimatedWeight, setEstimatedWeight] = useState<number>(0);
  const [isPacking, setIsPacking] = useState<boolean>(true);
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  const date = new Date().toLocaleDateString('en-US');
  const invoiceNumber = useRef(`BZP`);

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

  useEffect(() => {
    invoiceNumber.current = `BZP-${random.int(100000, 999999)}`;
    if (token) {
      getToken(token).then(() => {
        console.log('we have login ..........');
        getProducts();
        getSellers();
      });
    } else {
      router.push('/4/0/4');
    }
  }, []);

  const handleAddItem = (
    productName: string,
    price: number,
    quantity: number
  ) => {
    if (productName == '' || price == 0 || quantity == 0) {
      alert('Please enter price and quantity');
      return;
    }
    console.log('handleAddItem', productName, price, quantity);
    setItem([
      ...Items,
      { name: productName, price: price, quantity: quantity },
    ]);
    setPrice(0);
    setQuantity(0);
  };
  const calculateTotal = () => {
    if (!Items) return;
    const subTotal = Items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    const tax = subTotal * 0.05;
    const packingCharge = isPacking ? 150 : 0;
    const total = subTotal + tax + packingCharge;

    const estimatedWeight = Items.reduce(
      (acc, item) =>
        acc + (clothingMap.get(item?.name) ?? 0) * (item?.quantity ?? 0),
      0
    );

    setSubTotal(subTotal);
    setTax(tax);
    setTotal(total);
    setEstimatedWeight(estimatedWeight);
  };
  const handleRemoveItem = (index: number) => {
    const newItems = [...Items];
    newItems.splice(index, 1);
    setItem(newItems);
    calculateTotal();
  };
  // console.log("name", name);
  // const handleSellerSelect = (selectedValue: any) => {
  //   setSellerName(selectedValue.businessName as string);
  //   setSellerPhoneNumber(selectedValue.phoneNumber as string);
  // };

  const handleSelect = (selectedValue: any) => {
    setProductName(selectedValue.name as string);
  };
  const details = {
    buyerName: name,
    items: Items,
    buyerPhoneNumber: buyerPhoneNumber,
    sellerName: sellerName,
    sellerPhoneNumber: sellerPhoneNumber,
    subTotal: subTotal,
    tax: tax,
    total: total,
    estimatedWeight: Math.floor(estimatedWeight),
    packingCharges: isPacking ? 150 : 0,
  };
  useEffect(() => {
    calculateTotal();
  }, [Items]);
  return (
    <>
      <div className="  left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto  lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30 z-20">
        <h1>Create Kaccha Bill</h1>
      </div>
      <div className="bg-white rounded-lg shadow-lg px-8 py-10 max-w-xl mx-auto">
        <div className="p-8 rounded border border-gray-200">
          <div className="min-w-full mt-8 space-y-6">
            <div>
              <label
                htmlFor="name"
                className="text-sm text-gray-700 block mb-1 font-medium"
              >
                Buyer Name
              </label>
              <input
                type="text"
                name="name"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
                placeholder="Enter Customer name"
              />
            </div>
          </div>

          <div className=" mt-2 ">
            <div>
              <label
                htmlFor="buyerPhone"
                className="text-sm text-gray-700 block mb-1 font-medium"
              >
                Buyer Phone Number
              </label>
              <div className="flex space-x-2">
                <img
                  width="38"
                  height="38"
                  src="https://img.icons8.com/color/48/india-circular.png"
                  alt="india-circular"
                />
                <button>
                  <span>+91</span>
                </button>
                <input
                  type="text"
                  name="buyerPhone"
                  id="buyerPhone"
                  value={buyerPhoneNumber}
                  onChange={(e) => setBuyerPhoneNumber(e.target.value)}
                  className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
                  placeholder="Enter Buyer Phone Number"
                />
              </div>
            </div>
          </div>

          {/* <div className=" mt-2 ">
            <div>
            Seller name:
                <Dropdown options={sellerList} onSelect={handleSellerSelect} />
            </div>
          </div> */}

          <div className="flex flex-wrap m-2 justify-between">
            <div className="flex flex-col">
              <label htmlFor="productName" className="my-1">
                Product name:
                <Dropdown options={productList} onSelect={handleSelect} />
              </label>
              <label htmlFor="productPrice">
                Product Price:
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  name="productPrice"
                  id="productPrice"
                  className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 "
                />
              </label>

              <label htmlFor="productQuantity" className="my-1">
                Product Quantity:
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  name="productQuantity"
                  id="productQuantity"
                  className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 "
                />
              </label>
            </div>
            <div className="my-3">
              <button
                onClick={() =>
                  handleAddItem(productName, price || 0, quantity || 0)
                }
                className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50 m-1"
              >
                ADD
              </button>
              <button
                onClick={() => {
                  // handleDownloadImage(details)
                  if (document?.querySelector('#canvas') != null) {
                    html2canvas(
                      document.querySelector('#canvas') as HTMLElement
                    ).then((canvas) => {
                      // document.body.appendChild(canvas);
                      const link = document.createElement('a');
                      link.download = `kacchabill-${name}-${Date.now()}.png`;
                      link.href = canvas.toDataURL();
                      link.click();
                    });
                  }
                }}
                className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50 m-1"
              >
                DownloadBill
              </button>
            </div>
          </div>
          {/* togle select ispacking */}
          <div className="my-3">
            <label
              htmlFor="isPacking"
              className="text-sm text-gray-700 block font-medium"
            >
              Packing Charges Include
            </label>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isPacking"
                checked={isPacking}
                onChange={(e) => {
                  setIsPacking(e.target.checked);
                }}
                className="form-checkbox h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <span className="ml-2 text-sm text-gray-600">Yes</span>
            </div>
          </div>
        </div>
        <hr />
      </div>
      <div
        id="canvas"
        className="bg-white rounded-lg shadow-lg px-8 py-10 max-w-xl mx-auto"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <img
              className="h-8 w-8 mr-2"
              src="data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2235%22%20height%3D%2230%22%20fill%3D%22none%22%20viewBox%3D%220%200%2035%2030%22%3E%3Cg%20clip-path%3D%22url(%23clip0_2580_1868)%22%3E%3Cpath%20fill%3D%22%23fff%22%20d%3D%22M6.15%2024.458c-.294-.239-.287-.345-.014-.596.882-.814%201.15-1.791.639-2.845-.5-1.027-1.425-1.548-2.693-1.54-.537.003-1.076-.003-1.614.001-1.116.007-1.784.608-1.79%201.616-.005%201.071%200%202.142%200%203.213H.674c0%201.097-.007%202.194.003%203.291.009.964.706%201.588%201.78%201.605.538.008%201.076.003%201.615%200C5.39%2029.198%206.5%2028.55%206.96%2027.52c.491-1.102.212-2.231-.81-3.062Zm-4.501-3.414c.016-.464.274-.692.793-.7.597-.01%201.194-.016%201.79.002%201.035.03%201.817.783%201.809%201.72-.009.914-.795%201.644-1.82%201.667-.756.016-1.514%200-2.27.013-.229.003-.312-.068-.306-.27.01-.418.002-.837.002-1.255%200-.393-.011-.785.002-1.177Zm2.653%207.286c-.638.033-1.28.019-1.919.004-.444-.01-.717-.267-.73-.681-.016-.47-.004-.94-.004-1.41h-.003c0-.458.008-.915-.003-1.372-.006-.205.075-.275.301-.272.771.01%201.543-.016%202.313.01%201.06.035%201.939.871%201.959%201.824.02.977-.83%201.84-1.914%201.897ZM9.713%2020.163c.003%202.768.003%205.537%200%208.306-.001.154-.012.318-.067.461-.07.19-.245.294-.477.269-.22-.024-.385-.127-.42-.338a2.322%202.322%200%200%201-.026-.39c-.002-1.37%200-2.742%200-4.113v-4.193c0-.117-.007-.238.021-.351.053-.219.221-.33.47-.334.23-.004.395.098.456.296.037.123.043.257.043.387ZM17.708%2028.778c-.01.402-.343.428-.682.428h-2.4v-.001c-.771%200-1.542-.01-2.313.003-.533.01-.946-.164-1.178-.596-.224-.413-.124-.801.17-1.177%201.634-2.095%203.26-4.196%204.887-6.297.139-.179.33-.353.183-.602-.148-.251-.42-.193-.659-.195-1.134-.004-2.27-.001-3.404-.001-.131%200-.262-.003-.393-.006-.333-.006-.583-.115-.567-.453.014-.314.253-.408.573-.403.407.007.814%200%201.222%200%201.047%200%202.095.012%203.143-.004.533-.008.942.156%201.182.587.232.418.12.808-.167%201.178-1.63%202.097-3.26%204.197-4.888%206.296-.042.053-.086.106-.123.162-.254.377-.101.639.391.641%201.236.007%202.473.002%203.71.002.218%200%20.436.005.654%200%20.349-.006.67.03.659.439v-.001ZM25.711%2020.407c0%201.883.02%203.765-.007%205.647-.028%202.028-1.89%203.43-4.072%203.1-1.552-.233-2.776-1.498-2.809-2.94-.023-1.019-.004-2.039-.004-3.058h-.003c0-1.02.004-2.04-.002-3.06-.002-.312.035-.591.477-.613.351-.015.5.175.502.631.001%201.988-.004%203.975.003%205.962.004%201.059.736%201.928%201.816%202.183%201.124.265%202.229-.16%202.828-1.088.233-.362.298-.76.298-1.17v-5.765c0-.117-.005-.235.003-.352.021-.27.202-.395.488-.4.28-.006.436.139.47.374.024.181.013.366.013.55ZM29.065%205.177c-1.474%201.336-2.96%202.663-4.44%203.995L17.96%2015.16c-.123.11-.254.212-.38.318-.09.165-.246.269-.412.364-.285.26-.555.536-.857.78-.985.8-2.359.798-3.306-.04-1.896-1.676-3.769-3.374-5.651-5.063-.443-.397-.888-.792-1.326-1.191-1.06-.967-1.061-2.236-.003-3.208.377-.345.757-.687%201.144-1.023%201.079-.935%202.462-.942%203.53%200%201.326%201.173%202.636%202.363%203.952%203.544%201.076-.953%202.159-1.901%203.23-2.86%202.141-1.92%204.275-3.846%206.416-5.767%201.16-1.041%202.56-1.033%203.725.014.35.314.702.626%201.048.943%201.059.97%201.063%202.236-.005%203.205ZM33.934%2021.055c-.734-1.161-2.22-1.776-3.719-1.537-1.492.237-2.637%201.29-2.847%202.67-.173%201.13-.025%202.272-.071%203.167l-.001%203.222c0%20.316.08.585.496.62.316.027.483-.191.484-.606.002-.797.016-1.595-.007-2.393-.009-.303.106-.376.425-.368.742.018%201.485.01%202.227.003%201.033-.01%201.894-.37%202.58-1.06%201.035-1.041%201.2-2.504.433-3.718Zm-.507%201.68c-.057%201.224-1.105%202.18-2.448%202.228-.392.014-.786.002-1.179.002v-.001h-1.223c-.15%200-.305.004-.298-.192.03-.874-.11-1.755.075-2.62.26-1.208%201.53-1.962%202.943-1.79%201.219.147%202.184%201.224%202.13%202.374Z%22%2F%3E%3Cpath%20fill%3D%22%23F37022%22%20d%3D%22M29.065%205.177c-1.474%201.336-2.96%202.663-4.44%203.994l-6.665%205.99c-.123.11-.254.211-.38.317-.054%200-.085-.014-.105-.037a.13.13%200%200%201-.026-.05c-.007-.025-.01-.053-.015-.08.026-.225.172-.413.248-.624.38-1.057.038-1.955-.748-2.752-.275-.277-.372-.269-.678-.004-.293.255-.57.524-.869.774a2.011%202.011%200%200%201-2.566%200c-.827-.686-.829-.756-.03-1.474l1.483-1.33c.113-.102.214-.216.377-.26%201.076-.952%202.159-1.9%203.23-2.86%202.141-1.918%204.275-3.846%206.416-5.767%201.16-1.04%202.56-1.032%203.725.015.35.314.702.626%201.048.943%201.059.97%201.063%202.236-.005%203.205Z%22%2F%3E%3Cpath%20fill%3D%22%234D626B%22%20d%3D%22M17.516%2015.26c-.012.021-.008.05-.012.076a.444.444%200%200%201-.03.105c-.061.155-.193.272-.306.4-.285.261-.555.537-.857.781-.985.8-2.359.798-3.306-.04-1.896-1.676-3.769-3.374-5.651-5.063-.443-.397-.888-.792-1.326-1.191-1.06-.966-1.061-2.236-.003-3.208.377-.345.757-.687%201.144-1.023%201.079-.935%202.462-.942%203.53%200%201.326%201.173%202.636%202.363%203.952%203.544-.712.652-1.413%201.316-2.142%201.952-.303.265-.28.445-.002.715.605.59%201.263.957%202.194.683.35-.103.586-.33.836-.547.272-.236.55-.468.801-.72.199-.2.332-.166.53.008%201.149%201.013%201.377%202.22.648%203.527Z%22%2F%3E%3Cpath%20fill%3D%22%23F26F22%22%20d%3D%22M6.15%2024.458c-.294-.239-.287-.345-.014-.596.882-.814%201.15-1.791.639-2.845-.5-1.027-1.425-1.548-2.693-1.54-.537.003-1.076-.003-1.614.001-1.116.007-1.784.608-1.79%201.616-.005%201.071%200%202.142%200%203.213H.674c0%201.097-.007%202.194.003%203.291.009.964.706%201.588%201.78%201.605.538.008%201.076.003%201.615%200C5.39%2029.198%206.5%2028.55%206.96%2027.52c.491-1.102.212-2.231-.81-3.062Zm-4.501-3.414c.016-.464.274-.692.793-.7.597-.01%201.194-.016%201.79.002%201.035.03%201.817.783%201.809%201.72-.009.914-.795%201.644-1.82%201.667-.756.016-1.514%200-2.27.013-.229.003-.312-.068-.306-.27.01-.418.002-.837.002-1.255%200-.393-.011-.785.002-1.177Zm2.653%207.286c-.638.033-1.28.019-1.919.004-.444-.01-.717-.267-.73-.681-.016-.47-.004-.94-.004-1.41h-.003c0-.458.008-.915-.003-1.372-.006-.205.075-.275.301-.272.771.01%201.543-.016%202.313.01%201.06.035%201.939.871%201.959%201.824.02.977-.83%201.84-1.914%201.897Z%22%2F%3E%3Cpath%20fill%3D%22%23F27022%22%20d%3D%22M33.934%2021.055c-.734-1.161-2.22-1.776-3.719-1.537-1.492.237-2.637%201.29-2.847%202.67-.173%201.13-.025%202.272-.071%203.167l-.001%203.222c0%20.316.08.585.496.62.316.027.483-.191.484-.606.002-.797.016-1.595-.007-2.393-.009-.303.106-.376.425-.368.742.018%201.485.01%202.227.003%201.033-.01%201.894-.37%202.58-1.06%201.035-1.041%201.2-2.504.433-3.718Zm-.507%201.68c-.057%201.224-1.105%202.18-2.448%202.228-.392.014-.786.002-1.179.002v-.001h-1.223c-.15%200-.305.004-.298-.192.03-.874-.11-1.755.075-2.62.26-1.208%201.53-1.962%202.943-1.79%201.219.147%202.184%201.224%202.13%202.374Z%22%2F%3E%3Cpath%20fill%3D%22%23F37022%22%20d%3D%22M25.704%2026.054c-.028%202.028-1.89%203.43-4.072%203.1-1.552-.233-2.776-1.498-2.809-2.94-.023-1.019-.004-2.039-.004-3.058h-.003c0-1.02.004-2.04-.002-3.06-.002-.312.035-.591.477-.613.351-.015.5.175.502.631.001%201.988-.004%203.975.003%205.962.004%201.059.736%201.928%201.816%202.183%201.124.265%202.229-.16%202.828-1.088.233-.362.298-.76.298-1.17v-5.765c0-.117-.005-.235.003-.352.021-.27.202-.395.488-.4.28-.006.436.139.47.374.024.181.013.366.013.55%200%201.882.02%203.764-.007%205.646Z%22%2F%3E%3Cpath%20fill%3D%22%23F27022%22%20d%3D%22M17.708%2028.778c-.01.402-.343.428-.682.428h-2.4v-.001c-.771%200-1.542-.01-2.313.003-.533.01-.946-.164-1.178-.596-.224-.413-.124-.801.17-1.177%201.634-2.095%203.26-4.196%204.887-6.297.139-.179.33-.353.183-.602-.148-.251-.42-.193-.659-.195-1.134-.004-2.27-.001-3.404-.001-.131%200-.262-.003-.393-.006-.333-.006-.583-.115-.567-.453.014-.314.253-.408.573-.403.407.007.814%200%201.222%200%201.047%200%202.095.012%203.143-.004.533-.008.942.156%201.182.587.232.418.12.808-.167%201.178-1.63%202.097-3.26%204.197-4.888%206.296-.042.053-.086.106-.123.162-.254.377-.101.639.391.641%201.236.007%202.473.002%203.71.002.218%200%20.436.005.654%200%20.349-.006.67.03.659.439v-.001Z%22%2F%3E%3Cpath%20fill%3D%22%23F27123%22%20d%3D%22M9.713%2028.469c-.001.154-.012.318-.067.461-.07.19-.245.294-.477.269-.22-.024-.385-.127-.42-.338a2.322%202.322%200%200%201-.026-.39c-.002-1.37%200-2.742%200-4.113v-4.193c0-.117-.007-.238.021-.351.053-.219.221-.33.47-.334.23-.004.395.098.456.296.037.123.043.257.043.387.003%202.768.003%205.537%200%208.306Z%22%2F%3E%3Cpath%20fill%3D%22%23C3824E%22%20d%3D%22M17.58%2015.478c-.09.165-.246.269-.412.364.05-.174.154-.319.281-.45a1.67%201.67%200%200%201%20.055-.055l.076.141Z%22%2F%3E%3C%2Fg%3E%3Cdefs%3E%3CclipPath%20id%3D%22clip0_2580_1868%22%3E%3Cpath%20fill%3D%22%23fff%22%20d%3D%22M.672.239h33.74v28.97H.672z%22%2F%3E%3C%2FclipPath%3E%3C%2Fdefs%3E%3C%2Fsvg%3E"
              alt="Logo"
            />
            <div className="text-gray-700 font-semibold text-lg">Bizup</div>
          </div>
          <div className="text-gray-700">
            <div className="font-bold text-xl mb-2">INVOICE</div>
            <div className="text-sm">Date: {date}</div>
            <div className="text-sm">Invoice #: {invoiceNumber.current}</div>
          </div>
        </div>
        <div className="border-b-2 border-gray-300 pb-8 mb-8">
          <h2 className="text-2xl font-bold mb-4">Bill To:</h2>
          <div className="text-gray-700 mb-2">{name}</div>
          {buyerPhoneNumber && (
            <div className="text-gray-700 mb-2">+91{buyerPhoneNumber}</div>
          )}
          {/* {sellerName && (
            <div className="text-gray-700 mb-2"> Seller Name: {sellerName}</div>
          )}
          {sellerPhoneNumber && (
            <div className="text-gray-700 mb-2">
              {" "}
              Seller Phone Number: {sellerPhoneNumber}
            </div>
          )} */}
        </div>
        <table className="w-full text-left mb-8">
          <thead>
            <tr>
              <th className="text-gray-700 font-bold uppercase py-2">
                Description
              </th>
              <th className="text-gray-700 font-bold uppercase py-2">
                Quantity
              </th>
              <th className="text-gray-700 font-bold uppercase py-2">Price</th>
              <th className="text-gray-700 font-bold uppercase py-2 text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {Items.map((item, index) => (
              <tr key={index}>
                <td className="py-4 text-gray-700 text-left">{item.name}</td>
                <td className="py-4 text-gray-700">{item.quantity}</td>
                <td className="py-4 text-gray-700">{item.price}</td>
                <td className="py-4 text-gray-700 text-right">
                  {item.quantity * item.price}{' '}
                  <span data-html2canvas-ignore="true">
                    <button
                      onClick={() => handleRemoveItem(index)}
                      className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded-full"
                    >
                      x
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-end mb-8">
          <div className="text-gray-700 mr-2">
            Subtotal: ₹{details.subTotal}
          </div>
          <div className="text-gray-700"></div>
        </div>
        <div className="text-right mb-8">
          <div className="text-gray-700 mr-2">Tax: ₹{details.tax}</div>
        </div>
        <div className="text-right mb-8">
          <div className="text-gray-700 mr-2">
            Packing Charge: ₹{isPacking ? 150 : 0}
          </div>
        </div>
        <div className="text-right mb-8">
          <div className="text-gray-700 mr-2">
            Estimated Dead Weight: {details.estimatedWeight} kg
          </div>
        </div>
        <div className="flex justify-end mb-8">
          <div className="text-gray-700 mr-2">Total:</div>
          <div className="text-gray-700 font-bold text-xl">
            ₹{details.total}
          </div>
        </div>
      </div>
    </>
  );
}
