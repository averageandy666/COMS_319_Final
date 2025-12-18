import React, { useState, useEffect, useRef } from 'react';
import './FAQ.css';

export default function FAQ () {
    const [openAccordion, setOpenAccordion] = useState(null);
    const accordionRefs = useRef([]);

    const faqItems = [
        {
            id: "item1",
            question: "Are these products safe to use?",
            answer: "These products are perfectly safe to use as long as they are used as intended."
        },
        {
            id: "item2",
            question: "How much does shipping cost?",
            answer: "Shipping is free for orders over $50 in the United States! An additional fee may be charged for shipping outside the country. We do not ship to all countries."
        },
        {
            id: "item3",
            question: "Can I return an item? I accidentally bought the wrong size suit!",
            answer: "Absolutely! Send a refund ticket through customer support and our wonderful team will give you instructions on how to return the item for a full refund."
        },
        {
            id: "item4",
            question: "How long does it take for the products to be delivered?",
            answer: "It depends on where you are having them delivered. If you are within the United States, products usually take 3-5 business days to deliver. Outside of the country, you might have to wait up to 10 business days for products to ship overseas."
        },
        {
            id: "item5",
            question: "Do I need to sign up to use this store?",
            answer: "Not at all! Non-members can buy our products too! However, we highly encourage you to sign up, so you can make full use of all the features this store has to offer."
        },
        {
            id: "item6",
            question: "Is it safe to use my credit card in your store?",
            answer: "Absolutely! We encrypt all personal information that goes through our website and none of your information is stored after purchase, unless you choose to link your card to your account. Your information is safe with us."
        }
    ];

    const toggleAccordion = (id) => {
        setOpenAccordion(openAccordion === id ? null : id);
    };

    useEffect(() => {
        accordionRefs.current.forEach(ref => {
            if (ref) {
                const button = ref.querySelector('.accordion-button');
                const collapse = ref.querySelector('.accordion-collapse');

                if (button) {
                    button.removeAttribute('data-bs-toggle');
                    button.removeAttribute('data-bs-target');
                    button.removeAttribute('aria-controls');
                }

                if (collapse) {
                    collapse.removeAttribute('data-bs-parent');
                    collapse.removeAttribute('aria-labelledby');
                }
            }
        });
    }, []);

    return (
        <div className="faq-main-body">
            <h1 className="faq-title">
                Frequently Asked <br />Questions
            </h1>
            <div className="faq-body-container">
                <img
                    src={'./assets/questionmarks1_cgtjdh.png'}
                    className="faq-question-marks"
                    alt="Question marks decoration"
                />
                <div className="faq-accordion-container">
                    {faqItems.map((item, index) => (
                        <div
                            className="faq-accordion-item"
                            key={item.id}
                            ref={el => accordionRefs.current[index] = el}
                        >
                            <button
                                className={`faq-accordion-button ${openAccordion === item.id ? 'active' : ''}`}
                                onClick={() => toggleAccordion(item.id)}
                                aria-expanded={openAccordion === item.id}
                            >
                                {item.question}
                                <span className="faq-accordion-icon">
                                    {openAccordion === item.id ? '−' : '+'}
                                </span>
                            </button>
                            <div
                                className={`faq-accordion-content ${openAccordion === item.id ? 'open' : ''}`}
                                style={{
                                    maxHeight: openAccordion === item.id ? '500px' : '0',
                                    opacity: openAccordion === item.id ? '1' : '0'
                                }}
                            >
                                <div className="faq-accordion-body">
                                    {item.answer}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
