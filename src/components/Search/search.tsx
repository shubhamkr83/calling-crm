/* eslint-disable @next/next/no-img-element */
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ThreeCircles } from "react-loader-spinner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "../ui/command";
import { CaretSortIcon, CheckIcon } from "@radix-ui/react-icons";
import { CommandList } from "cmdk";
import { useEffect, useRef, useState } from "react";
import { SearchInterface, searchCatalog, tokenizeImage } from "@/services/user";
import { CircleX, Images } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { cityList } from "@/services/marketList";
import { Checkbox } from "../ui/checkbox";
import dayjs from "dayjs";

const suitableForList = [
  {
    label: "Men",
    value: "men",
  },
  {
    label: "Women",
    value: "women",
  },
  {
    label: "Kids",
    value: "kids",
  },
];

const FormSchema = z.object({
  search: z.string({
    required_error: "Search field cannot be empty",
  }),
  seller: z.string(),
  market: z.string(), // market is actually city now
  product: z.string(),
  file: z.any(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  priorityOnly: z.boolean(),
  priceOnly: z.boolean(),
  suitable_for: z.string().optional(),
});
const imagekitTransform = (price: string) =>
  `&tr=w-600,l-text,bg-white,r-max,pa-30,fs-30,lx-30,ly-30,i-Rs.%20${price},l-end`;

export default function Search({
  sellerList,
  productList,
}: {
  sellerList: any;
  productList: any;
}) {
  const [sellerSearchOpen, setSellerSearchOpen] = useState(false);
  const [marketSearchOpen, setMarketSearchOpen] = useState(false);
  const [productSearchOpen, setProductSearchOpen] = useState(false);
  const [suitableForSearchOpen, setSuitableForSearchOpen] = useState(false);
  const [suitableForSearchQuery, setSuitableForSearchQuery] = useState("");
  const [sellerSearchQuery, setSellerSearchQuery] = useState("");
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [marketSearchQuery, setMarketSearchQuery] = useState("");
  const [catalog, setCatalog] = useState<any>(null);
  const [selectedImages, setSelectedImages] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [searchMode, setSearchMode] = useState<string>("general");
  const [imageVector, setImageVector] = useState<any>(null);
  const [imageB64, setImageB64] = useState<any>(null);
  const [offset, setOffset] = useState<number>(0);
  const limit = useRef<number>(50);
  const [currentSearchConfig, setCurrentSearchConfig] =
    useState<SearchInterface | null>(null);
  // const languages = [
  //   { label: "English", value: "en" },
  //   { label: "French", value: "fr" },
  //   { label: "German", value: "de" },
  //   { label: "Spanish", value: "es" },
  //   { label: "Portuguese", value: "pt" },
  //   { label: "Russian", value: "ru" },
  //   { label: "Japanese", value: "ja" },
  //   { label: "Korean", value: "ko" },
  //   { label: "Chinese", value: "zh" },
  // ] as const;
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      search: "",
      seller: "",
      product: "",
      market: "",
      priorityOnly: true,
      priceOnly: true,
      suitable_for: "",
    },
  });

  useEffect(() => {}, []);

  const fileReadOperation = (file: File) => {
    console.log(file, typeof file);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = function () {
        console.log("RESULT", reader.result);
        resolve(reader.result);
      };
      reader.onerror = function () {
        reject(reader.error);
      };
      reader.readAsDataURL(file);
    });
  };

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    if (
      data?.search === "" &&
      data?.seller === "" &&
      data?.product === "" &&
      data?.market === "" &&
      data?.priorityOnly &&
      data?.priceOnly &&
      data?.suitable_for === "" &&
      imageVector === null
    ) {
      return;
    }

    if (data?.seller) setSearchMode("seller");
    else setSearchMode("general");
    setCurrentSearchConfig({
      // this is for pagination , dont use elsewhere
      searchQuery: data?.search,
      seller: data?.seller,
      minPrice: data?.minPrice,
      maxPrice: data?.maxPrice,
      imageVector: imageVector,
      product: data?.product,
      market: data?.market,
      priorityOnly: data?.priorityOnly,
      priceOnly: data?.priceOnly,
      suitable_for: data?.suitable_for,
      offset: 0,
      limit: limit.current,
    });
    setOffset(0);
    // this is api call
    searchCatalog({
      searchQuery: data?.search,
      seller: data?.seller,
      minPrice: data?.minPrice,
      maxPrice: data?.maxPrice,
      imageVector: imageVector,
      product: data?.product,
      market: data?.market,
      priorityOnly: data?.priorityOnly,
      priceOnly: data?.priceOnly,
      suitable_for: data?.suitable_for,
      offset: 0,
      limit: limit.current,
    })
      .then((data: any) => {
        console.log("catalog data", data);
        setCatalog(data || null);
        setTimeout(() => {
          const element = document.getElementById("results");
          if (element)
            element.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      })
      .catch((err) => {
        console.log("error", err);
      });
    toast({
      title: "You submitted the following values:",
      description: (
        <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
          <code className="text-white">{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
    });
  }

  const loadMore = () => {
    if (searchMode === "general") return;
    if (currentSearchConfig === null) return;
    if (offset === -1) return;
    const params: SearchInterface = currentSearchConfig;

    params.offset = offset + limit.current;
    setOffset(offset + limit.current);

    searchCatalog(params)
      .then((data: any) => {
        console.log("catalog more data", data);
        const currentCatalog = { ...catalog };
        catalog.items.push(...data.items);
        setCatalog(currentCatalog);
        if (data.items.length < limit.current) {
          setOffset(-1); // no more items so load more wont work
        }
      })
      .catch((err) => {
        console.log("error", err);
      });
  };

  const imageOnchange = async (e: any) => {
    console.log("file", e.target.files[0]);
    const b64File = await fileReadOperation(e.target.files[0]);
    setImageB64(b64File);
    await tokenizeImage(b64File as string).then((data: any) => {
      console.log("image tokenized", data);
      setImageVector(data?.embedding[0]);
    });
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

  const toDataURL = (url: string, priceText: number | string) => {
    if (url.indexOf("?") <= -1) url += "?";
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
    const arr: string[] = dataurl.split(",");
    // @ts-expect-error - Regex match might be null but we know it won't be in this context
    let mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    if (mime === "binary/octet-stream") {
      // deals with jpe issue which we have
      mime = "image/jpeg";
    }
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
    console.log(files);
    if (navigator.canShare && navigator.canShare({ files: files })) {
      navigator
        .share({
          files: files,
          title,
          text,
        })
        .then(() => console.log("Share was successful."))
        .catch((error) => {
          setLoading(false);
          console.log("Sharing failed", error);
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
            selectedImages[key].thubmbnailDriveLink,
            selectedImages[key]?.priceText?.toString()
          ).then(
            // @ts-expect-error - Type issues with the promise resolution
            (dataUrl: string) => {
              // console.log("Here is Base64 Url", dataUrl);
              const fileData = dataURLtoFile(dataUrl, key + ".jpg");
              // console.log("Here is JavaScript File Object", fileData);
              return Promise.resolve(fileData);
            }
          )
        );
      }
      Promise.all(promiseArr).then((data) => {
        // console.log("data", data);
        setLoading(false);
        shareFile(data, "", "");
      });
    } catch (err) {
      console.log("error in sharing ", err);
      setLoading(false);
    }
  };
  return (
    <div>
      <div className="p-2">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="w-2/2 space-y-6"
          >
            <div className="flex">
              <Button
                onClick={() => {
                  form.reset();
                  setImageVector(null);
                  setImageB64(null);
                  setCatalog(null);
                  setOffset(0);
                }}
              >
                Reset
              </Button>
            </div>
            <FormField
              control={form.control}
              name="search"
              render={({ field }) => (
                <FormItem>
                  {/* <FormLabel>Search Text</FormLabel> */}
                  <Input {...field} placeholder="Search Text" />
                  {/* <FormDescription>
                  This is your name. You can manage your name in your{" "}
                  <Link href="/examples/forms">profile settings</Link>.
                </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="seller"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  {/* <FormLabel>Seller</FormLabel> */}
                  <Popover
                    open={sellerSearchOpen}
                    onOpenChange={setSellerSearchOpen}
                  >
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? sellerList.find(
                                (language: any) =>
                                  language.value === field.value
                              )?.label
                            : "Select Seller"}
                          <div className="flex flex-column">
                            <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            <CircleX
                              className="ml-2 h-4 w-4 shrink-0 opacity-50"
                              onClick={(e) => {
                                e.preventDefault();
                                // setSearchMode("general");
                                form.setValue("seller", "");
                              }}
                            />
                          </div>
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0">
                      <Command shouldFilter={false}>
                        <CommandInput
                          placeholder="Search Sellers..."
                          className="h-9"
                          value={sellerSearchQuery}
                          onValueChange={(val) => {
                            // console.log(val);
                            setSellerSearchQuery(val);
                          }}
                        />
                        <CommandList>
                          <CommandEmpty>No Seller found.</CommandEmpty>
                          <CommandGroup>
                            {sellerList
                              .filter((language: any) =>
                                language.label
                                  .toLowerCase()
                                  .match(sellerSearchQuery.toLowerCase())
                              )
                              .slice(0, 5)
                              .map((language: any) => {
                                return (
                                  <CommandItem
                                    value={language.label}
                                    key={language.value}
                                    onSelect={() => {
                                      form.setValue("seller", language.value);
                                      // setSearchQuery(language.label);
                                      // setSearchMode("seller");
                                      setSellerSearchOpen(false);
                                    }}
                                  >
                                    {language.label}
                                    <CheckIcon
                                      className={cn(
                                        "ml-auto h-4 w-4",
                                        language.value === field.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                );
                              })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  {/* <FormDescription>
                  Search for Catalog here, filters available for seller
                </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="market"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  {/* <FormLabel>Seller</FormLabel> */}
                  <Popover
                    open={marketSearchOpen}
                    onOpenChange={setMarketSearchOpen}
                  >
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? cityList.find(
                                (language: any) =>
                                  language.value === field.value
                              )?.label
                            : "Select Market"}
                          <div className="flex flex-column">
                            <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            <CircleX
                              className="ml-2 h-4 w-4 shrink-0 opacity-50"
                              onClick={(e) => {
                                e.preventDefault();
                                // setSearchMode("general");
                                form.setValue("market", "");
                              }}
                            />
                          </div>
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0">
                      <Command shouldFilter={false}>
                        <CommandInput
                          placeholder="Search Markets..."
                          className="h-9"
                          value={marketSearchQuery}
                          onValueChange={(val) => {
                            // console.log(val);
                            setMarketSearchQuery(val);
                          }}
                        />
                        <CommandList>
                          <CommandEmpty>No Market found.</CommandEmpty>
                          <CommandGroup>
                            {cityList
                              .filter((language: any) =>
                                language.label
                                  .toLowerCase()
                                  .match(marketSearchQuery.toLowerCase())
                              )
                              .slice(0, 5)
                              .map((language: any) => {
                                return (
                                  <CommandItem
                                    value={language.label}
                                    key={language.value}
                                    onSelect={() => {
                                      form.setValue("market", language.value);
                                      // setSearchQuery(language.label);
                                      // setSearchMode("seller");
                                      setMarketSearchOpen(false);
                                    }}
                                  >
                                    {language.label}
                                    <CheckIcon
                                      className={cn(
                                        "ml-auto h-4 w-4",
                                        language.value === field.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                );
                              })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  {/* <FormDescription>
                  Search for Catalog here, filters available for seller
                </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="product"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  {/* <FormLabel>Seller</FormLabel> */}
                  <Popover
                    open={productSearchOpen}
                    onOpenChange={setProductSearchOpen}
                  >
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? productList.find(
                                (language: any) =>
                                  language.value === field.value
                              )?.label
                            : "Select Product"}
                          <div className="flex flex-column">
                            <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            <CircleX
                              className="ml-2 h-4 w-4 shrink-0 opacity-50"
                              onClick={(e) => {
                                e.preventDefault();
                                // setSearchMode("general");
                                form.setValue("product", "");
                              }}
                            />
                          </div>
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0">
                      <Command shouldFilter={false}>
                        <CommandInput
                          placeholder="Search Product..."
                          className="h-9"
                          value={productSearchQuery}
                          onValueChange={(val) => {
                            // console.log(val);
                            setProductSearchQuery(val);
                          }}
                        />
                        <CommandList>
                          <CommandEmpty>No Product found.</CommandEmpty>
                          <CommandGroup>
                            {productList
                              .filter((language: any) =>
                                language.label
                                  .toLowerCase()
                                  .match(productSearchQuery.toLowerCase())
                              )
                              .slice(0, 5)
                              .map((language: any) => {
                                return (
                                  <CommandItem
                                    value={language.label}
                                    key={language.value}
                                    onSelect={() => {
                                      form.setValue("product", language.value);
                                      // setSearchQuery(language.label);
                                      // setSearchMode("seller");
                                      setProductSearchOpen(false);
                                    }}
                                  >
                                    {language.label}
                                    <CheckIcon
                                      className={cn(
                                        "ml-auto h-4 w-4",
                                        language.value === field.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                );
                              })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  {/* <FormDescription>
                  Search for Catalog here, filters available for seller
                </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="suitable_for"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  {/* <FormLabel>Seller</FormLabel> */}
                  <Popover
                    open={suitableForSearchOpen}
                    onOpenChange={setSuitableForSearchOpen}
                  >
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? suitableForList.find(
                                (language: any) =>
                                  language.value === field.value
                              )?.label
                            : "Select a Suitable For Criteria"}
                          <div className="flex flex-column">
                            <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            <CircleX
                              className="ml-2 h-4 w-4 shrink-0 opacity-50"
                              onClick={(e) => {
                                e.preventDefault();
                                // setSearchMode("general");
                                form.setValue("suitable_for", "");
                              }}
                            />
                          </div>
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0">
                      <Command shouldFilter={false}>
                        <CommandInput
                          placeholder="Search Suitable for..."
                          className="h-9"
                          value={suitableForSearchQuery}
                          onValueChange={(val) => {
                            // console.log(val);
                            setSuitableForSearchQuery(val);
                          }}
                        />
                        <CommandList>
                          <CommandEmpty>Nothing found.</CommandEmpty>
                          <CommandGroup>
                            {suitableForList
                              .filter((language: any) =>
                                language.label
                                  .toLowerCase()
                                  .match(suitableForSearchQuery.toLowerCase())
                              )
                              .slice(0, 5)
                              .map((language: any) => {
                                return (
                                  <CommandItem
                                    value={language.label}
                                    key={language.value}
                                    onSelect={() => {
                                      form.setValue(
                                        "suitable_for",
                                        language.value
                                      );
                                      // setSearchQuery(language.label);
                                      // setSearchMode("seller");
                                      setSuitableForSearchOpen(false);
                                    }}
                                  >
                                    {language.label}
                                    <CheckIcon
                                      className={cn(
                                        "ml-auto h-4 w-4",
                                        language.value === field.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                );
                              })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  {/* <FormDescription>
                  Search for Catalog here, filters available for seller
                </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex">
              <FormField
                control={form.control}
                name="file"
                render={({ field }) => (
                  <FormItem className="w-4/6 pr-4 flex flex-row relative">
                    {/* <FormLabel>Image Search</FormLabel> */}
                    <Input
                      {...field}
                      type="file"
                      id="file_upload_btn"
                      placeholder="Image"
                      accept="image/*"
                      onChange={(e) => imageOnchange(e)}
                      style={{ display: "none" }}
                    />
                    <label
                      htmlFor="file_upload_btn"
                      style={{
                        margin: 0,
                        border: "1px solid #e7e7e4",
                        borderRadius: "10px",
                        width: "100%",
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "space-evenly",
                      }}
                    >
                      <Images style={{ margin: "10px" }} />{" "}
                      {imageB64 && (
                        <div className="flex justify-evenly">
                          <img
                            src={imageB64}
                            alt="image for search"
                            style={{
                              margin: "auto",
                              borderRadius: "5px",
                              maxHeight: "34px",
                              maxWidth: "44px",
                            }}
                          />
                        </div>
                      )}
                    </label>
                    {/* <FormDescription>
                      Upload Image here for Image Search
                    </FormDescription> */}

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="minPrice"
                render={({ field }) => (
                  <FormItem className="w-4/6 pr-4">
                    {/* <FormLabel>Min Price</FormLabel> */}
                    <Input
                      {...field}
                      placeholder="Min Price"
                      style={{ minHeight: 50 }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="maxPrice"
                render={({ field }) => (
                  <FormItem className="w-4/6 pl-4">
                    {/* <FormLabel>Max Price</FormLabel> */}
                    <Input
                      {...field}
                      placeholder="Max Price"
                      style={{ minHeight: 50 }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-evenly">
              {/* <FormField
                control={form.control}
                name="priorityOnly"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-4 py-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Priority Only</FormLabel>
                    </div>
                  </FormItem>
                )}
              /> */}
              <FormField
                control={form.control}
                name="priceOnly"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-4 py-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Price Only</FormLabel>
                    </div>
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit">Submit</Button>
          </form>
        </Form>
      </div>
      <div className="flex flex-row justify-content-end">
        {Object.keys(selectedImages).length > 0 && (
          <>
            <Button className="w-1/4 bg-lime-400 m-3" onClick={shareImages}>
              Share ({Object.keys(selectedImages).length})
            </Button>
            <Button
              className="w-1/4 bg-red-900 m-3"
              onClick={() => {
                setSelectedImages({});
              }}
            >
              Clear
            </Button>
          </>
        )}
      </div>
      <div className="p-2" id="results" style={{ paddingTop: "80px" }}>
        {catalog !== null ? (
          searchMode === "general" ? (
            catalog?.sellers?.length > 0 ? (
              catalog?.sellers?.map((seller: any, index: number) => (
                <Card className="my-2 relative" key={"seller" + index}>
                  <CardHeader>
                    <CardTitle>
                      {seller?.name}{" "}
                      {seller?.items.length > 0
                        ? `(${seller?.items[0]?.market?.city})`
                        : ""}
                    </CardTitle>
                    {/* <CardDescription>
                {seller?.name}
                </CardDescription> */}
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-8">
                      {seller?.items.length > 0
                        ? seller?.items.map((catalogItem: any) => (
                            <div
                              key={catalogItem.id}
                              style={{
                                width: "auto",
                                height: "auto",
                                position: "relative",
                                border: Object.hasOwn(
                                  selectedImages,
                                  catalogItem.id
                                )
                                  ? "2px solid red"
                                  : "",
                              }}
                            >
                              <div
                                style={{
                                  position: "relative",
                                  height: "inherit",
                                }}
                              >
                                <img
                                  src={catalogItem.thubmbnailDriveLink}
                                  // fill
                                  style={{ height: "inherit" }}
                                  alt={catalogItem.title}
                                  onClick={() =>
                                    searchMode !== "general" &&
                                    toggleSelection(catalogItem)
                                  }
                                />
                              </div>
                              <div
                                className=""
                                style={{
                                  position: "relative",
                                  bottom: "0px",
                                  left: 0,
                                }}
                              >
                                <p>{catalogItem.seller.businessName}</p>
                                {catalogItem.priceText && (
                                  <p>₹{catalogItem.priceText}</p>
                                )}
                                {catalogItem?.setQuantity && (
                                  <p>SetQuantity: {catalogItem.setQuantity}</p>
                                )}
                                <p>
                                  Updated:{" "}
                                  {dayjs(catalogItem.uploadDate).fromNow()}
                                </p>
                              </div>
                            </div>
                          ))
                        : ""}
                      <div
                        style={{
                          width: "auto",
                          height: "175px",
                          position: "relative",
                          border: "1px solid #e2e2e2",
                        }}
                      >
                        <div
                          style={{
                            position: "relative",
                            height: 150,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          onClick={() => {
                            console.log("clicking here", seller, form);
                            form.setValue("seller", seller._id);
                            form.handleSubmit(onSubmit)();
                          }}
                        >
                          {offset !== -1 && (
                            <img
                              src="more_items.svg"
                              alt="click here for more"
                              style={{ height: "50%", width: "50%" }}
                            />
                          )}
                          {offset !== -1
                            ? "Click here for more"
                            : "No more results to show"}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  {/* <CardFooter className="flex justify-between">
                <Button variant="outline">Cancel</Button>
                <Button>Deploy</Button>
              </CardFooter> */}
                </Card>
              ))
            ) : (
              <p>No results</p>
            )
          ) : (
            <div className="grid grid-cols-3 gap-8">
              {catalog?.items?.length > 0 ? (
                catalog?.items.map((catalogItem: any) => (
                  <div
                    key={catalogItem.id}
                    style={{
                      width: "auto",
                      // height: "175px",
                      position: "relative",
                      border: Object.hasOwn(selectedImages, catalogItem.id)
                        ? "2px solid red"
                        : "",
                    }}
                  >
                    <div
                      style={{
                        position: "relative",
                        //  height: 150
                      }}
                    >
                      <img
                        src={catalogItem.thubmbnailDriveLink}
                        // fill
                        alt={catalogItem.title}
                        onClick={() =>
                          searchMode !== "general" &&
                          toggleSelection(catalogItem)
                        }
                      />
                    </div>
                    <div
                      className=""
                      style={
                        {
                          // position: "absolute",
                          // bottom: "-20px",
                          // left: 0,
                        }
                      }
                    >
                      <p>{catalogItem.seller.businessName}</p>
                      {catalogItem.priceText && <p>₹{catalogItem.priceText}</p>}
                      {catalogItem?.setQuantity && (
                        <p>SetQuantity: {catalogItem.setQuantity}</p>
                      )}
                      <p>Updated: {dayjs(catalogItem.uploadDate).fromNow()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p>No Results</p>
              )}
              <div className="col-span-3">
                <button className="block m-auto" onClick={() => loadMore()}>
                  <div className="flex flex-col items-center justify-center">
                    <span>Load more</span>
                    <img
                      src="load_more.svg"
                      alt="load more"
                      style={{ width: 50 }}
                    />
                  </div>
                </button>
              </div>
            </div>
          )
        ) : (
          <p>Search not initiated</p>
        )}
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
    </div>
  );
}
