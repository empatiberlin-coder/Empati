const Subscription = require('../models/subscription.model');
const UserProfile = require('../models/user-profile.model');
const config = require('../config');
const { getStripeClient } = require('../lib/stripe');

const ACTIVE_STATES = ['active', 'trialing'];

function mapStripeStatus(status) {
  if (['active', 'trialing', 'past_due', 'canceled', 'incomplete'].includes(status)) {
    return status;
  }

  return 'incomplete';
}

async function applySubscriptionToProfile({ userId, planId, stripeCustomerId, stripeSubscriptionId, status, currentPeriodEnd }) {
  const role = ACTIVE_STATES.includes(status) ? 'premium' : 'free';

  await UserProfile.findOneAndUpdate(
    { userId },
    {
      $set: {
        role,
        subscription: {
          status,
          planId,
          stripeCustomerId,
          stripeSubscriptionId,
          currentPeriodEnd: currentPeriodEnd ? new Date(currentPeriodEnd * 1000) : null
        },
        updatedAt: new Date()
      }
    },
    { upsert: true }
  );
}

async function subscribe(req, res, next) {
  try {
    const { planId, customer } = req.body;

    if (!planId) {
      return res.status(400).json({ message: 'planId is required' });
    }

    if (!customer || !customer.email) {
      return res.status(400).json({ message: 'customer.email is required' });
    }

    const stripe = getStripeClient();

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: planId, quantity: 1 }],
      customer_email: customer.email,
      client_reference_id: String(req.user.id),
      metadata: {
        userId: String(req.user.id),
        planId,
        customerName: customer.name || ''
      },
      success_url: config.stripeSuccessUrl,
      cancel_url: config.stripeCancelUrl
    });

    await Subscription.create({
      userId: req.user.id,
      planId,
      status: 'pending',
      stripeCheckoutSessionId: session.id,
      stripeCustomerId: session.customer ? String(session.customer) : '',
      email: customer.email,
      name: customer.name || ''
    });

    return res.status(201).json({
      checkoutUrl: session.url,
      sessionId: session.id,
      status: 'pending'
    });
  } catch (error) {
    return next(error);
  }
}

async function handleCheckoutSessionCompleted(session) {
  const planId = session.metadata?.planId || '';
  const userId = session.metadata?.userId || session.client_reference_id;

  if (!userId) {
    return;
  }

  const update = {
    status: 'active',
    stripeCheckoutSessionId: session.id,
    stripeCustomerId: session.customer ? String(session.customer) : '',
    stripeSubscriptionId: session.subscription ? String(session.subscription) : ''
  };

  await Subscription.findOneAndUpdate(
    { stripeCheckoutSessionId: session.id },
    {
      $set: {
        userId,
        planId,
        ...update
      }
    },
    { upsert: true }
  );

  await applySubscriptionToProfile({
    userId,
    planId,
    stripeCustomerId: update.stripeCustomerId,
    stripeSubscriptionId: update.stripeSubscriptionId,
    status: 'active',
    currentPeriodEnd: null
  });
}

async function handleSubscriptionLifecycle(subscription) {
  const stripeSubscriptionId = String(subscription.id);
  const stripeCustomerId = String(subscription.customer || '');
  const status = mapStripeStatus(subscription.status);

  const existing = await Subscription.findOneAndUpdate(
    { stripeSubscriptionId },
    {
      $set: {
        status,
        stripeCustomerId,
        currentPeriodEnd: subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : null
      }
    },
    { new: true }
  );

  if (!existing) {
    return;
  }

  await applySubscriptionToProfile({
    userId: existing.userId,
    planId: existing.planId,
    stripeCustomerId,
    stripeSubscriptionId,
    status,
    currentPeriodEnd: subscription.current_period_end
  });
}

async function stripeWebhook(req, res, next) {
  try {
    const stripe = getStripeClient();
    const signature = req.headers['stripe-signature'];

    if (!signature || !config.stripeWebhookSecret) {
      return res.status(400).json({ message: 'Invalid webhook configuration' });
    }

    const event = stripe.webhooks.constructEvent(req.body, signature, config.stripeWebhookSecret);

    if (event.type === 'checkout.session.completed') {
      await handleCheckoutSessionCompleted(event.data.object);
    }

    if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      await handleSubscriptionLifecycle(event.data.object);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  subscribe,
  stripeWebhook
};
