const stripe = process.env.STRIPE_SECRET_KEY
  ? require('stripe')(process.env.STRIPE_SECRET_KEY)
  : null;

const createPaymentIntent = async (req, res) => {
  const { amount } = req.body;
  console.log(`Received request to create payment intent with amount: ${amount}`);

  try {
    if (!stripe) {
      return res.status(503).json({ error: 'Payment service is not configured' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
    });
    console.log('Payment intent created successfully:', paymentIntent);
    res.status(200).json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createPaymentIntent };
