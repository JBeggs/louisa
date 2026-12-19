export type FaqItem = { question: string; answer: string }

export function buildLouisaFaqs(): FaqItem[] {
  return [
    {
      question: 'Where do you deliver?',
      answer:
        'We deliver frozen chicken and vacuum-packed steaks in the Brits and Hartbeespoort area, North West. Enter your delivery address at checkout so we can confirm your area.',
    },
    {
      question: 'When do you deliver?',
      answer:
        "We deliver Monday to Friday. Please place your order at least 2 days ahead so we can schedule cold-chain delivery on your preferred weekday.",
    },
    {
      question: 'Is delivery included in the price?',
      answer:
        'Yes. Delivery is built into every listed product price. You will not pay a separate delivery fee at checkout.',
    },
    {
      question: 'How should I store my order when it arrives?',
      answer:
        'Your order travels cold-chain and should stay frozen. Move chicken and steaks straight into your freezer as soon as they arrive.',
    },
    {
      question: 'What are the combo boxes?',
      answer:
        'We offer three ready-made freezer boxes: the Family Chicken Box, Steak Night Box, and Mixed Freezer Box — each bundled for easy family meals and braai nights, with delivery included.',
    },
    {
      question: 'Are the steaks vacuum-packed?',
      answer:
        'Yes. Steaks are individually vacuum-packed for freshness — T-bone, rump, sirloin, tenderised family packs and rump tail bulk packs.',
    },
    {
      question: 'How do I pay?',
      answer:
        'Pay securely at checkout with your credit or debit card through our payment provider. You will receive an order confirmation once payment is complete.',
    },
    {
      question: 'What if something is wrong with my order?',
      answer:
        'Contact us as soon as possible with your order number. See our Returns page for our policy, or email django.python.pro@gmail.com or call 0725235515.',
    },
  ]
}