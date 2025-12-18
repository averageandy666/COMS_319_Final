import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import "./PaymentConfirmation.css";

export default function PaymentConfirmation() {
    const { state } = useLocation();
    const course = state?.course;
    const f = state?.form;
    const user = state?.user;

    const [form, setForm] = useState({
        cardnum: "",
        cvv: "",
        expirationDate: "",
        cardholder: "",
        billingadd: "",
        billingstate: "",
        billingcountry: "",
        billingzip: "",
        shippingadd: "",
        shippingstate: "",
        shippingcountry: "",
        shippingzip: "",
    });

    const [errors, setErrors] = useState({});
    const [showPopup, setShowPopup] = useState(false);
    const [receiptCode, setReceiptCode] = useState("");
    const [sameAsBilling, setSameAsBilling] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));

        setErrors((prev) => {
            const newErrors = { ...prev };
            if (name === "cardnum" && value && !isNaN(value)) delete newErrors.cardnum;
            if (name === "cvv" && !isNaN(value) && value.length === 3) delete newErrors.cvv;
            if (name === "expirationDate" && value) delete newErrors.expirationDate;
            return newErrors;
        });
    };

    const handleSameAsBillingChange = (e) => {
        const checked = e.target.checked;
        setSameAsBilling(checked);
        
        if (checked) {
            setForm(prev => ({
                ...prev,
                shippingadd: prev.billingadd,
                shippingstate: prev.billingstate,
                shippingcountry: prev.billingcountry,
                shippingzip: prev.billingzip
            }));
        }
    };

    const validate = () => {
        const e = {};
        if (!form.cardnum || isNaN(form.cardnum)) e.cardnum = "Enter valid card number";
        if (!form.cvv || isNaN(form.cvv) || form.cvv.length !== 3) e.cvv = "Enter valid CVV";
        if (!form.cardholder) e.cardholder = "Enter valid name";
        if (!form.expirationDate) e.expirationDate = "Expiration date required";
        if (!form.billingadd) e.billingadd = "Billing address required";
        if (!form.billingstate) e.billingstate = "Billing state required";
        if (!form.billingcountry) e.billingcountry = "Billing country required";
        if (!form.billingzip) e.billingzip = "Billing ZIP code required";
        if (!sameAsBilling) {
            if (!form.shippingadd) e.shippingadd = "Shipping address required";
            if (!form.shippingstate) e.shippingstate = "Shipping state required";
            if (!form.shippingcountry) e.shippingcountry = "Shipping country required";
            if(!form.shippingzip) e.shippingzip = "Shipping zip required"
        }
        return e;
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-md">
            <h2 className="text-2xl font-bold mb-2">Payment confirmation for {course?.title}</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="payment-confirmation-section">
                    <h3 className="text-lg font-semibold mb-3">Card Information</h3>
                    
                    <div>
                        <label className="block font-semibold">Card Number</label>
                        <input
                            name="cardnum"
                            type="text"
                            value={form.cardnum}
                            onChange={handleChange}
                            className="w-full border rounded-lg p-2"
                        />
                        {errors.cardnum && <p className="text-red-500 text-sm">{errors.cardnum}</p>}
                    </div>

                    <div className="payment-confirmation-cvv-doe">
                        <div className="payment-confirmation-cvv">
                            <label className="block font-semibold">CVV</label>
                            <input
                                name="cvv"
                                type="text"
                                value={form.cvv}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2"
                            />
                            {errors.cvv && <p className="text-red-500 text-sm">{errors.cvv}</p>}
                        </div>

                        <div className="payment-confirmation-doe">
                            <label className="block font-semibold">Expiration Date</label>
                            <input
                                name="expirationDate"
                                type="date"
                                value={form.expirationDate}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2"
                            />
                            {errors.expirationDate && (
                                <p className="text-red-500 text-sm">{errors.expirationDate}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block font-semibold">Cardholder Name</label>
                        <input
                            name="cardholder"
                            type="text"
                            value={form.cardholder}
                            onChange={handleChange}
                            className="w-full border rounded-lg p-2"
                        />
                        {errors.cardholder && <p className="text-red-500 text-sm">{errors.cardholder}</p>}
                    </div>
                </div>

                <div className="payment-confirmation-pseudo"></div>

                <div className="payment-confirmation-section">
                    <h3 className="text-lg font-semibold mb-3">Billing Address</h3>
                    
                    <div>
                        <label className="block font-semibold">Billing Address</label>
                        <input
                            name="billingadd"
                            type="text"
                            value={form.billingadd}
                            onChange={handleChange}
                            className="w-full border rounded-lg p-2"
                        />
                        {errors.billingadd && <p className="text-red-500 text-sm">{errors.billingadd}</p>}
                    </div>

                    <div className="payment-confirmation-address-grid">
                        <div>
                            <label className="block font-semibold">State</label>
                            <input
                                name="billingstate"
                                type="text"
                                value={form.billingstate}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2"
                            />
                            {errors.billingstate && <p className="text-red-500 text-sm">{errors.billingstate}</p>}
                        </div>

                        <div>
                            <label className="block font-semibold">Country</label>
                            <input
                                name="billingcountry"
                                type="text"
                                value={form.billingcountry}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2"
                            />
                            {errors.billingcountry && <p className="text-red-500 text-sm">{errors.billingcountry}</p>}
                        </div>

                        <div>
                            <label className="block font-semibold">ZIP Code</label>
                            <input
                                name="billingzip"
                                type="text"
                                value={form.billingzip}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2"
                            />
                            {errors.billingzip && <p className="text-red-500 text-sm">{errors.billingzip}</p>}
                        </div>
                    </div>
                </div>

                <div className="payment-confirmation-pseudo"></div>

                <div className="payment-confirmation-section">
                    <h3 className="text-lg font-semibold mb-3">Shipping Address</h3>
                    
                    <div className="mb-4">
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={sameAsBilling}
                                onChange={handleSameAsBillingChange}
                                className="mr-2"
                            />
                            Same as billing address
                        </label>
                    </div>

                    <div>
                        <label className="block font-semibold">Shipping Address</label>
                        <input
                            name="shippingadd"
                            type="text"
                            value={form.shippingadd}
                            onChange={handleChange}
                            className="w-full border rounded-lg p-2"
                            disabled={sameAsBilling}
                        />
                        {errors.shippingadd && <p className="text-red-500 text-sm">{errors.shippingadd}</p>}
                    </div>

                    <div className="payment-confirmation-address-grid">
                        <div>
                            <label className="block font-semibold">State</label>
                            <input
                                name="shippingstate"
                                type="text"
                                value={form.shippingstate}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2"
                                disabled={sameAsBilling}
                            />
                            {errors.shippingstate && <p className="text-red-500 text-sm">{errors.shippingstate}</p>}
                        </div>

                        <div>
                            <label className="block font-semibold">Country</label>
                            <input
                                name="shippingcountry"
                                type="text"
                                value={form.shippingcountry}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2"
                                disabled={sameAsBilling}
                            />
                            {errors.shippingcountry && <p className="text-red-500 text-sm">{errors.shippingcountry}</p>}
                        </div>

                        <div>
                            <label className="block font-semibold">ZIP Code</label>
                            <input
                                name="shippingzip"
                                type="text"
                                value={form.shippingzip}
                                onChange={handleChange}
                                className="w-full border rounded-lg p-2"
                                disabled={sameAsBilling}
                            />
                            {errors.shippingzip && <p className="text-red-500 text-sm">{errors.shippingzip}</p>}
                        </div>
                    </div>
                </div>

                <div className="payment-confirmation-pseudo"></div>

                <div className="payment-confirmation-section">
                    <h3 className="text-lg font-semibold mb-3">Order Summary</h3>
                    
                    <div className="payment-confirmation-totals">
                        <h2 className="payment-confirmation-totals-left">Subtotal:</h2>
                        <p className="payment-confirmation-totals-right">
                            ${course?.price?.toFixed(2)}
                        </p>
                    </div>

                    <div className="payment-confirmation-totals">
                        <h2 className="payment-confirmation-totals-left">Tax:</h2>
                        <p className="payment-confirmation-totals-right">
                            ${(course?.price * 0.1).toFixed(2)}
                        </p>
                    </div>

                    <div className="payment-confirmation-pseudo"></div>

                    <div className="payment-confirmation-totals">
                        <h2 className="payment-confirmation-totals-left">Total:</h2>
                        <p className="payment-confirmation-totals-right">
                            ${(course?.price * 1.1).toFixed(2)}
                        </p>
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition duration-200"
                >
                    Pay ${(course?.price * 1.1).toFixed(2)}
                </button>
            </form>

            {showPopup && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white p-6 rounded shadow-lg text-center">
                        <h2 className="text-xl font-bold mb-4">Payment Successful 🎉</h2>
                        <p>Name: {user?.name}</p>
                        <p>Course: {course?.title}</p>
                        <p>You paid ${(course?.price * 1.1).toFixed(2)}</p>
                        <p className="mt-2"><strong>{receiptCode}</strong></p>
                        <button
                            onClick={() => setShowPopup(false)}
                            className="mt-4 bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );

    function handleSubmit(e) {
        e.preventDefault();
        const eCheck = validate();
        if (Object.keys(eCheck).length) {
            setErrors(eCheck);
        } else {
            const code = "Transaction ID: " + Math.floor(Math.random() * 1000000);
            setReceiptCode(code);
            setShowPopup(true);
        }
    }
}