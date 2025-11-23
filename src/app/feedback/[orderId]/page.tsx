/* eslint-disable @next/next/no-img-element */
'use client';
import { fetchOrderDetails, sendOrderFeedback } from '@/services/order';
import { useRouter, useSearchParams } from 'next/navigation';
import { use, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
const IMAGE_PREFIX =
  'https://ik.imagekit.io/bizup/appsheet/BizupOrderManagement_dev_930030498_24_05_13';
export default function BuyerProfile(props: {
  params: Promise<{ orderId: string }>;
}) {
  const params = use(props.params);

  const { orderId } = params;

  const [orderDetails, setOrderDetails] = useState<any>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  useEffect(() => {
    console.log(token);
    if (orderId) {
      fetchOrderDetails(orderId).then((res) => {
        console.log('order details', res);
        setOrderDetails(res.order);
      });
    } else {
      router.push('/4/0/4');
    }
  }, []);

  return (
    <>
      <main
        className="flex  flex-col items-center justify-between p-2 pt-24"
        style={{ maxWidth: 800, margin: 'auto' }}
      >
        <h2> Feedback</h2>
        order Id: {orderId}
        <FeedbackForm orderId={orderId} orderDetails={orderDetails} />
      </main>
    </>
  );
}

const FeedbackForm = ({
  orderId,
  orderDetails,
}: {
  orderId: string;
  orderDetails: any;
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const watchFormType = watch('feedback_type', '');
  // Submit handler
  const onSubmit = (data: any) => {
    console.log('form data', data, errors);
    let product_feedback_final = data?.product_feedback;
    // adding all checkbox data to product feedback
    if (data?.product_feedback_defective_items)
      product_feedback_final += `\n - Defective piece present`;
    if (data?.product_feedback_dislike_quality)
      product_feedback_final += `\n - Did not like quality`;
    if (data?.product_feedback_missing_items)
      product_feedback_final += `\n - Missing items`;
    if (data?.product_feedback_wrong_color)
      product_feedback_final += `\n - Wrong color`;
    if (data?.product_feedback_wrong_items)
      product_feedback_final += `\n - Wrong items`;
    if (data?.product_feedback_wrong_size)
      product_feedback_final += `\n - Wrong size`;

    let service_feedback_final = data?.service_feedback;

    if (data?.service_feedback_bad_bizup_agent_behaviour)
      service_feedback_final += `\n - Bad Bizup Agent Behaviour`;
    if (data?.service_feedback_bad_delivery_person_behaviour)
      service_feedback_final += `\n - Bad Delivery Person Behaviour`;
    if (data?.service_feedback_delay_in_delivery)
      service_feedback_final += `\n - Delay in Delivery`;
    if (data?.service_feedback_delay_in_dispatch)
      service_feedback_final += `\n - Delay in dispatch`;
    if (data?.service_feedback_did_not_understand_at_time_of_verification)
      service_feedback_final += `\n - Did not understand at the time of verification`;
    if (data?.service_feedback_expensive_delivery)
      service_feedback_final += `\n - Expensive Delivery`;
    if (data?.service_feedback_lack_of_clarity_on_bill_payment)
      service_feedback_final += `\n - Lack of clarity on bill payment`;
    if (data?.service_feedback_did_not_understand_at_time_of_verification)
      service_feedback_final += `\n - Did not like quality`;
    if (data?.service_feedback_not_doorstep_delivery)
      service_feedback_final += `\n - Not doorstep delivery`;

    const formData: any = {
      order_number: orderId,
      feedback_type: data?.feedback_type,
      created_by: data?.updated_by,
      updated_by: data?.updated_by,
    };
    if (data?.feedback_type === 'D0') {
      formData.product_feedback = product_feedback_final;
      formData.service_feedback = service_feedback_final;
      if (data?.product_sold) formData.product_sold = data?.product_sold;
      if (data?.refund_awareness)
        formData.refund_awareness = data?.refund_awareness === 'true' ? 1 : 0;
      if (data?.reorder_probability)
        formData.reorder_probability = data?.reorder_probability;
      if (data?.reorder_feedback)
        formData.reorder_feedback = data?.reorder_feedback;
      if (data?.open_issue) formData.open_issue = data?.open_issue;
      //   if (data?.updated_by) formData.updated_by = data?.updated_by;
    }

    if (data?.feedback_type === 'D7') {
      formData.comment = data?.comments;
      const obj: any = {};
      for (const key of Object.keys(data)) {
        if (key.indexOf('item_feedback_') > -1) {
          const item_id = key.replace('item_feedback_', '');
          if (!obj[item_id]) obj[item_id] = {};
          obj[item_id]['order_image_id'] = item_id;
          obj[item_id]['item_feedback'] = data[key];
        }
        if (key.indexOf('item_satisfaction_') > -1) {
          const item_id = key.replace('item_satisfaction_', '');
          if (!obj[item_id]) obj[item_id] = {};
          obj[item_id]['order_image_id'] = item_id;
          obj[item_id]['item_satisfaction'] =
            data[key] === 'true' ? 1 : data[key] === 'false' ? 0 : null;
        }
      }
      formData.items = Object.keys(obj).map((key) => obj[key]);
    }

    if (data?.feedback_type === 'D30') {
      formData.percentage_sold = data?.percentage_sold;
      formData.qualitative_feedback = data?.qualitative_feedback;
      formData.current_requirement = data?.current_requirement;
    }

    //api call
    console.log(' formData', formData);

    sendOrderFeedback(orderId, formData)
      .then((result) => {
        console.log(result);
        setIsSubmitted(true);
      })
      .catch((error) => {
        console.log('error', error);
      });
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-white shadow-md rounded-md">
      <h2 className="text-xl font-semibold mb-4">Feedback Form</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Select Field */}
        <div className="flex flex-col">
          <label
            htmlFor="feedback_type"
            className="text-sm font-medium text-gray-700 mb-2"
          >
            Select Feedback Type
          </label>
          <Controller
            name="feedback_type"
            control={control}
            rules={{ required: 'Select an option' }}
            render={({ field }) => (
              <select
                {...field}
                id="feedback_type"
                className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select an option</option>
                <option value="D0">D0 Feedback</option>
                <option value="D7">D7 Feedback</option>
                <option value="D30">D30 Feedback</option>
              </select>
            )}
          />
          {errors.feedback_type && (
            <span className="text-red-500 text-sm">
              {String(errors.feedback_type.message)}
            </span>
          )}
        </div>
        {watchFormType === 'D0' && (
          <>
            {/* Product Feedback 1 */}
            <div className="flex flex-col">
              <label
                htmlFor="product_feedback"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Product Feedback Checklist
              </label>
              <Controller
                name="product_feedback_wrong_size"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="c1" {...field} />
                    <label
                      className="Label"
                      htmlFor="c1"
                      style={{ paddingLeft: 10 }}
                    >
                      Wrong Sizes
                    </label>
                  </div>
                )}
              />
              <Controller
                name="product_feedback_wrong_color"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="c2" {...field} />
                    <label
                      className="Label"
                      htmlFor="c2"
                      style={{ paddingLeft: 10 }}
                    >
                      Wrong Color
                    </label>
                  </div>
                )}
              />
              <Controller
                name="product_feedback_missing_items"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="c3" {...field} />
                    <label
                      className="Label"
                      htmlFor="c3"
                      style={{ paddingLeft: 10 }}
                    >
                      Missing Items
                    </label>
                  </div>
                )}
              />
              <Controller
                name="product_feedback_wrong_items"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="c4" {...field} />
                    <label
                      className="Label"
                      htmlFor="c4"
                      style={{ paddingLeft: 10 }}
                    >
                      Wrong Items
                    </label>
                  </div>
                )}
              />
              <Controller
                name="product_feedback_dislike_quality"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="c5" {...field} />
                    <label
                      className="Label"
                      htmlFor="c5"
                      style={{ paddingLeft: 10 }}
                    >
                      Did not like quality
                    </label>
                  </div>
                )}
              />
              <Controller
                name="product_feedback_defective_items"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="c6" {...field} />
                    <label
                      className="Label"
                      htmlFor="c6"
                      style={{ paddingLeft: 10 }}
                    >
                      Defective Piece(s) present
                    </label>
                  </div>
                )}
              />
            </div>
            {/* Product Feedback 1 */}
            <div className="flex flex-col">
              <label
                htmlFor="product_feedback"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Product Feedback
              </label>

              <Controller
                name="product_feedback"
                control={control}
                rules={{ required: 'Product Feedback is required' }}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="product_feedback"
                    // type="text"
                    rows={4}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                )}
              />
              {errors.product_feedback && (
                <span className="text-red-500 text-sm">
                  {String(errors.product_feedback.message)}
                </span>
              )}
            </div>

            {/* Service Feedback checklist */}
            <div className="flex flex-col">
              <label
                htmlFor="service_feedback"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Service Feedback Checklist
              </label>
              {/* Expensive delivery, Delay in delivery, Delay in dispatch, Bad delivery person behaviour, Bad Bizup agent behaviour, Not doorstep delivery, Lack of clarity on bill & payment, Did not understand at time of verification,  */}
              <Controller
                name="service_feedback_expensive_delivery"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="s1" {...field} />
                    <label
                      className="Label"
                      htmlFor="s1"
                      style={{ paddingLeft: 10 }}
                    >
                      Expensive Delivery
                    </label>
                  </div>
                )}
              />
              <Controller
                name="service_feedback_delay_in_delivery"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="s2" {...field} />
                    <label
                      className="Label"
                      htmlFor="s2"
                      style={{ paddingLeft: 10 }}
                    >
                      Delay in Delivery
                    </label>
                  </div>
                )}
              />
              <Controller
                name="service_feedback_delay_in_dispatch"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="s3" {...field} />
                    <label
                      className="Label"
                      htmlFor="s3"
                      style={{ paddingLeft: 10 }}
                    >
                      Delay in Dispatch
                    </label>
                  </div>
                )}
              />
              <Controller
                name="service_feedback_bad_delivery_person_behaviour"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="s4" {...field} />
                    <label
                      className="Label"
                      htmlFor="s4"
                      style={{ paddingLeft: 10 }}
                    >
                      Bad Delivery Person Behaviour
                    </label>
                  </div>
                )}
              />
              <Controller
                name="service_feedback_bad_bizup_agent_behaviour"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="s5" {...field} />
                    <label
                      className="Label"
                      htmlFor="s5"
                      style={{ paddingLeft: 10 }}
                    >
                      Bad Bizup Agent Behaviour
                    </label>
                  </div>
                )}
              />
              <Controller
                name="service_feedback_not_doorstep_delivery"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="s6" {...field} />
                    <label
                      className="Label"
                      htmlFor="s6"
                      style={{ paddingLeft: 10 }}
                    >
                      Not Doorstep Delivery
                    </label>
                  </div>
                )}
              />
              <Controller
                name="service_feedback_lack_of_clarity_on_bill_payment"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="s7" {...field} />
                    <label
                      className="Label"
                      htmlFor="s7"
                      style={{ paddingLeft: 10 }}
                    >
                      Lack of Clarity on Bill & Payment
                    </label>
                  </div>
                )}
              />
              <Controller
                name="service_feedback_did_not_understand_at_time_of_verification"
                control={control}
                rules={{}}
                render={({ field }) => (
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" id="s8" {...field} />
                    <label
                      className="Label"
                      htmlFor="s8"
                      style={{ paddingLeft: 10 }}
                    >
                      Did not understand at time of verification
                    </label>
                  </div>
                )}
              />
            </div>
            {/* Service Feedback */}
            <div className="flex flex-col">
              <label
                htmlFor="service_feedback"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Service Feedback
              </label>
              <Controller
                name="service_feedback"
                control={control}
                rules={{ required: 'Service Feedback is required' }}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="service_feedback"
                    // type="text"
                    rows={4}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                )}
              />
              {errors.service_feedback && (
                <span className="text-red-500 text-sm">
                  {String(errors.service_feedback.message)}
                </span>
              )}
            </div>

            {/* refund awareness */}
            <div className="flex flex-col">
              <label
                htmlFor="refund_awareness"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Are you aware of Bizup’s return/ refund process?
              </label>
              <Controller
                name="refund_awareness"
                control={control}
                rules={{ required: 'This is a mandatory field' }}
                render={({ field }) => (
                  <select
                    {...field}
                    id="refund_awareness"
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select an option</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                )}
              />
              {errors.refund_awareness && (
                <span className="text-red-500 text-sm">
                  {String(errors.refund_awareness.message)}
                </span>
              )}
            </div>

            {/* Reorder Probability */}
            <div className="flex flex-col">
              <label
                htmlFor="reorder_probability"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                1 se 10 me kya sambhawna hai <br />
                ki aap fir se order lagayenge?
              </label>
              <Controller
                name="reorder_probability"
                control={control}
                rules={{
                  required: false,
                }}
                render={({ field }) => (
                  <input
                    {...field}
                    id="reorder_probability"
                    type="number"
                    min={0}
                    max={10}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  />
                )}
              />
              {errors.reorder_probability && (
                <span className="text-red-500 text-sm">
                  {String(errors.reorder_probability.message)}
                </span>
              )}
            </div>

            {/* Reorder Feedback */}
            <div className="flex flex-col">
              <label
                htmlFor="reorder_feedback"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                When are you likely to order again?
              </label>
              <Controller
                name="reorder_feedback"
                control={control}
                // rules={{ required: "Service Feedback is required" }}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="reorder_feedback"
                    // type="text"
                    rows={4}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                )}
              />
              {errors.reorder_feedback && (
                <span className="text-red-500 text-sm">
                  {String(errors.reorder_feedback.message)}
                </span>
              )}
            </div>

            {/* Product Sold */}
            {/* <div className="flex flex-col">
              <label
                htmlFor="product_sold"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Product Sold
              </label>
              <Controller
                name="product_sold"
                control={control}
                rules={{
                  required: false,
                }}
                render={({ field }) => (
                  <input
                    {...field}
                    id="product_sold"
                    type="number"
                    min={0}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  />
                )}
              />
              {errors.product_sold && (
                <span className="text-red-500 text-sm">
                  {String(errors.product_sold.message)}
                </span>
              )}
            </div> */}

            {/* Score */}
            {/* <div className="flex flex-col">
              <label
                htmlFor="score"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Score
              </label>
              <Controller
                name="score"
                control={control}
                rules={{
                  required: false,
                }}
                render={({ field }) => (
                  <input
                    {...field}
                    id="score"
                    type="number"
                    min={0}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  />
                )}
              />
              {errors.score && (
                <span className="text-red-500 text-sm">
                  {String(errors.score.message)}
                </span>
              )}
            </div> */}

            {/* Any open issues */}
            <div className="flex flex-col">
              <label
                htmlFor="open_issue"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Any open issue?
              </label>
              <Controller
                name="open_issue"
                control={control}
                // rules={{ required: "Service Feedback is required" }}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="open_issue"
                    // type="text"
                    rows={4}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                )}
              />
              {errors.open_issue && (
                <span className="text-red-500 text-sm">
                  {String(errors.open_issue.message)}
                </span>
              )}
            </div>
          </>
        )}

        {watchFormType === 'D7' && (
          <div className="flex flex-col">
            {orderDetails &&
              orderDetails.map((item: any, index: number) => (
                <div className="flex flex-row" key={item.id + String(index)}>
                  <div className="flex flex-col col-span-6">
                    <div className="flex flex-row">
                      <img
                        src={`${IMAGE_PREFIX}/${item.image}`}
                        alt=""
                        style={{ width: '80%', padding: '20px' }}
                      />
                    </div>
                    {(item?.price || item?.quantity) && (
                      <div className="flex flex-col">
                        {item?.price && <p>Price: {item.price}</p>}
                        {item?.quantity && <p>Quantity: {item.quantity}</p>}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col col-span-6">
                    <div className="flex flex-row">
                      <div className="flex flex-col">
                        <p style={{ textDecoration: 'underline' }}>
                          {item.product_details}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-row">
                      <div className="flex flex-col">
                        <label
                          htmlFor={`item_satisfaction_${item.image_id}`}
                          className="text-sm font-medium text-gray-700 mb-2"
                          style={{ marginTop: '5px' }}
                        >
                          Maal se santusht hain ?
                        </label>
                        <Controller
                          name={`item_satisfaction_${item.image_id}`}
                          control={control}
                          rules={{ required: 'Select yes or no' }}
                          render={({ field }) => (
                            <select
                              {...field}
                              id={`item_satisfaction_${item.image_id}`}
                              className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                            >
                              <option value="">Select an option</option>
                              <option value="true">yes</option>
                              <option value="false">no</option>
                            </select>
                          )}
                        />
                        {Object.keys(errors).indexOf(
                          `item_satisfaction_${item.image_id}`
                        ) > -1 &&
                          errors?.[`item_satisfaction_${item.image_id}`]
                            ?.message !== '' && (
                            <span className="text-red-500 text-sm">
                              {String(
                                errors?.[`item_satisfaction_${item.image_id}`]
                                  ?.message
                              )}
                            </span>
                          )}
                      </div>
                    </div>
                    <div className="flex flex-row">
                      <div className="flex flex-col">
                        <label
                          htmlFor={`item_feedback_${item.image_id}`}
                          className="text-sm font-medium text-gray-700 mb-2"
                        >
                          Product Feedback
                        </label>
                        <Controller
                          name={`item_feedback_${item.image_id}`}
                          control={control}
                          rules={{ required: false }}
                          render={({ field }) => (
                            <textarea
                              {...field}
                              rows={4}
                              id={`item_feedback_${item.image_id}`}
                              //   type="text"
                              className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                            ></textarea>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            {/*d7 comments issues */}
            <div className="flex flex-col">
              <label
                htmlFor="comments"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Comments
              </label>
              <Controller
                name="comments"
                control={control}
                // rules={{ required: "Service Feedback is required" }}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="comments"
                    // type="text"
                    rows={4}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                )}
              />
              {errors.comments && (
                <span className="text-red-500 text-sm">
                  {String(errors.comments.message)}
                </span>
              )}
            </div>
          </div>
        )}

        {watchFormType === 'D30' && (
          <div className="flex flex-col">
            {/* How much sold Feedback percentage_sold */}
            <div className="flex flex-col">
              <label
                htmlFor="percentage_sold"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Aapka Bizup se khareede hue maal me se kitna bik gaya hoga?
                (Percentage value 0-100 %)
              </label>
              <Controller
                name="percentage_sold"
                control={control}
                rules={{
                  required: 'Enter a valid percentage value between 0 and 100',
                }}
                render={({ field }) => (
                  <input
                    {...field}
                    id="percentage_sold"
                    type="number"
                    defaultValue={0}
                    min={0}
                    max={100}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  />
                )}
              />
              {errors.percentage_sold && (
                <span className="text-red-500 text-sm">
                  {String(errors.percentage_sold.message)}
                </span>
              )}
            </div>

            {/*d30 qualitative feedback */}
            <div className="flex flex-col">
              <label
                htmlFor="qualitative_feedback"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Qualitative Feedback on Products sold vs not sold
              </label>
              <Controller
                name="qualitative_feedback"
                control={control}
                // rules={{ required: "Qualitative Feedback is required" }}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="qualitative_feedback"
                    // type="text"
                    rows={3}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                )}
              />
              {errors.qualitative_feedback && (
                <span className="text-red-500 text-sm">
                  {String(errors.qualitative_feedback.message)}
                </span>
              )}
            </div>
            <br />
            {/*d30 current Request */}
            <div className="flex flex-col">
              <label
                htmlFor="current_requirement"
                className="text-sm font-medium text-gray-700 mb-2"
              >
                Current Requirement
              </label>
              <Controller
                name="current_requirement"
                control={control}
                // rules={{ required: "Service Feedback is required" }}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="current_requirement"
                    // type="text"
                    rows={3}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                )}
              />
              {errors.current_requirement && (
                <span className="text-red-500 text-sm">
                  {String(errors.current_requirement.message)}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2">
              {orderDetails &&
                orderDetails.map((item: any, index: number) => (
                  <div className="" key={`image-${index}`}>
                    <img
                      src={`${IMAGE_PREFIX}/${item.image}`}
                      alt=""
                      style={{ padding: '20px' }}
                    />

                    {item?.price || item?.quantity ? (
                      <div className="">
                        {item?.price && <p>Price: {item.price}</p>}
                        {item?.quantity && <p>Quantity: {item.quantity}</p>}
                      </div>
                    ) : (
                      <p>Price and quantity are null</p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* UpdatedBy */}
        <div className="flex flex-col">
          <label
            htmlFor="updated_by"
            className="text-sm font-medium text-gray-700 mb-2"
          >
            Updated by
          </label>
          <Controller
            name="updated_by"
            control={control}
            rules={{ required: 'Select an option' }}
            render={({ field }) => (
              <select
                {...field}
                id="updated_by"
                className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select an option</option>
                <option value="joshih955@gmail.com">joshih955@gmail.com</option>
                <option value="preet.solanki@bizup.app">
                  preet.solanki@bizup.app
                </option>
                <option value="anshika.richhariya@bizup.app">
                  anshika.richhariya@bizup.app
                </option>
                <option value="8505940138.srk.srk@gmail.com">
                  8505940138.srk.srk@gmail.com
                </option>
                <option value="ankit.tarun@bizup.app ">
                  ankit.tarun@bizup.app
                </option>
                <option value="jeet@bizup.app">jeet@bizup.app</option>
              </select>
            )}
          />
          {errors.updated_by && (
            <span className="text-red-500 text-sm">
              {String(errors.updated_by.message)}
            </span>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Submit
          </button>
        </div>

        {isSubmitted && (
          <div className="flex justify-center">
            <p
              style={{
                backgroundImage:
                  'linear-gradient(to right, violet,blue,  lightblue)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Feedback submitted successfully!
            </p>
            <p
              style={{
                backgroundImage:
                  'linear-gradient(to right, violet,blue,  lightblue)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {' '}
              Please refresh form to continue....{' '}
            </p>
          </div>
        )}
      </form>
    </div>
  );
};
