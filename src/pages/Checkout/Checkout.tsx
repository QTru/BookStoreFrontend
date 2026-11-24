import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, NotebookPen, PackageOpen, RefreshCw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/authSlice';
import { cartLoaded } from '@/features/cart/cartSlice';
import { showNotices } from '@/features/cart/cartSync';
import { showToast } from '@/store/slices/toastSlice';
import { toQueryError, type QueryError } from '@/services/axiosBaseQuery';
import { useAddAddressMutation, useGetAddressesQuery } from '@/features/account/services/accountApi';
import { usePasswordConfirmation } from '@/features/account/hooks/usePasswordConfirmation';
import {
  MAX_ADDRESSES,
  validateAddress,
  type AddressErrors,
  type AddressField,
} from '@/features/account/addressValidation';
import { checkoutApi, useGetCheckoutQuoteQuery, usePlaceOrderMutation } from '@/features/checkout/services/checkoutApi';
import AddressSection, { type AddressChoice } from '@/features/checkout/components/AddressSection/AddressSection';
import PaymentMethodSection from '@/features/checkout/components/PaymentMethodSection/PaymentMethodSection';
import CheckoutSection from '@/features/checkout/components/CheckoutSection/CheckoutSection';
import CheckoutSummary from '@/features/checkout/components/CheckoutSummary/CheckoutSummary';
import type { CheckoutConflict, PlaceOrderInput, ShippingAddressInput } from '@/types/checkout.types';
import type { PaymentMethod } from '@/types/order.types';

const NOTE_MAX = 500;

const isConflict = (body: unknown): body is CheckoutConflict =>
  !!body && typeof body === 'object' && 'quote' in body && !!(body as CheckoutConflict).quote;

/**
 * Checkout of the saved cart (behind ProtectedRoute), on one page: delivery address (physical books
 * only), payment method and note on the left; the order as the server priced it on the right.
 * Amounts always come from the server; placing the order sends the total the customer saw, and a
 * different total on the server (price, stock or voucher changed) brings back the new quote to review.
 */
export default function Checkout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectUser)!;
  const {
    data: quote,
    isLoading,
    isFetching,
    error,
    refetch,
    fulfilledTimeStamp,
  } = useGetCheckoutQuoteQuery(user.id, { refetchOnMountOrArgChange: true });
  const needsAddress = !!quote?.requiresAddress;
  const { data: addresses = [], isLoading: addressesLoading } = useGetAddressesQuery(user.id, { skip: !needsAddress });
  const [placeOrder, { isLoading: placing }] = usePlaceOrderMutation();
  const [addAddress] = useAddAddressMutation();
  const password = usePasswordConfirmation();

  const [addressChoice, setAddressChoice] = useState<AddressChoice | null>(null);
  const [addressForm, setAddressForm] = useState<ShippingAddressInput>({
    recipientName: user.fullName,
    phone: user.phone ?? '',
    province: '',
    district: '',
    ward: '',
    addressLine: '',
  });
  const [addressErrors, setAddressErrors] = useState<AddressErrors>({});
  const [addressError, setAddressError] = useState<string | null>(null);
  const [saveToBook, setSaveToBook] = useState(false);
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [note, setNote] = useState('');
  const [banner, setBanner] = useState<{ tone: 'changed' | 'error'; message: string } | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'Checkout · BookStore';
  }, []);

  // Preselect the default address (first in the list), or the form when the book is empty.
  const choice: AddressChoice | null =
    addressChoice !== null && (addressChoice === 'new' || addresses.some((a) => a.id === addressChoice))
      ? addressChoice
      : addressesLoading
        ? null
        : (addresses[0]?.id ?? 'new');

  // Cash on delivery for physical books, otherwise the first allowed method; keep the customer's pick.
  const allowed = quote?.paymentMethods ?? [];
  const paymentMethod = method && allowed.includes(method) ? method : (allowed[0] ?? null);

  // What the server changed in the cart while pricing it (removed, capped...).
  const shownNotices = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!quote || shownNotices.current === fulfilledTimeStamp) return;
    shownNotices.current = fulfilledTimeStamp;
    showNotices(dispatch, quote.notices);
  }, [quote, fulfilledTimeStamp, dispatch]);

  const showBanner = (tone: 'changed' | 'error', message: string) => {
    setBanner({ tone, message });
    requestAnimationFrame(() => bannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  };

  const setField = (field: AddressField, value: string) => {
    setAddressForm((f) => ({ ...f, [field]: value }));
    setAddressErrors((e) => ({ ...e, [field]: null }));
  };

  const submit = async (target: Pick<PlaceOrderInput, 'addressId' | 'address'>) => {
    if (!quote || !paymentMethod) return;
    setBanner(null);
    try {
      const result = await placeOrder({
        ...target,
        paymentMethod,
        note: note.trim() || undefined,
        expectedTotal: quote.total,
      }).unwrap();
      dispatch(cartLoaded(result.cart));
      navigate(
        result.requiresPayment
          ? `/checkout/pay/${result.orderCode}`
          : `/account/orders/${result.orderCode}?status=placed`,
        { replace: true },
      );
    } catch (caught) {
      const failure = toQueryError(caught as QueryError) ?? { status: 0, message: 'Something went wrong' };
      if (failure.status === 409 && isConflict(failure.body)) {
        // Show the new amounts; the customer reviews them and places the order again.
        dispatch(checkoutApi.util.upsertQueryData('getCheckoutQuote', user.id, failure.body.quote));
        showBanner('changed', failure.message);
      } else if (failure.parameter?.startsWith('address.')) {
        setAddressErrors({ [failure.parameter.slice('address.'.length) as AddressField]: failure.message });
      } else if (failure.status === 404 && target.addressId) {
        setAddressError('This address is no longer in your address book. Choose another one.');
      } else {
        showBanner('error', failure.message);
      }
    }
  };

  const handlePlaceOrder = () => {
    if (!quote || !paymentMethod) return;
    if (!needsAddress) return void submit({});
    if (choice === null) {
      setAddressError('Choose a delivery address');
      return;
    }
    setAddressError(null);
    if (choice !== 'new') return void submit({ addressId: choice });

    const errors = validateAddress({ ...addressForm, makeDefault: false });
    setAddressErrors(errors);
    if (Object.values(errors).some(Boolean)) {
      document.getElementById('checkout-step-1')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (!saveToBook || addresses.length >= MAX_ADDRESSES) return void submit({ address: addressForm });

    // Saved first (asks for the password), then the order is placed with the new address.
    password.ask({
      title: 'Save the address to your address book',
      confirmLabel: 'Save and place order',
      run: async (currentPassword) => {
        const saved = await addAddress({
          ...addressForm,
          makeDefault: addresses.length === 0,
          currentPassword,
        }).unwrap();
        setAddressChoice(saved.id);
        setSaveToBook(false);
        void submit({ addressId: saved.id });
      },
      onError: (failure) => {
        if (failure.parameter && failure.parameter in addressForm) {
          setAddressErrors({ [failure.parameter as AddressField]: failure.message });
        } else {
          dispatch(showToast({ tone: 'warning', message: failure.message }));
        }
      },
    });
  };

  const header = (
    <header className="mb-6">
      <h1 className="font-serif text-2xl font-bold sm:text-3xl">Checkout</h1>
      <ol className="mt-2 flex items-center gap-2 text-xs text-charcoal/60" aria-label="Progress">
        <li>
          <Link to="/cart" className="hover:text-accent">
            Cart
          </Link>
        </li>
        <li aria-hidden="true">›</li>
        <li className="font-semibold text-charcoal" aria-current="step">
          Checkout
        </li>
        <li aria-hidden="true">›</li>
        <li>Done</li>
      </ol>
    </header>
  );

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl">
        {header}
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-4">
            <div className="h-56 animate-pulse rounded-lg bg-charcoal/10" />
            <div className="h-40 animate-pulse rounded-lg bg-charcoal/10" />
          </div>
          <div className="h-96 animate-pulse rounded-lg bg-charcoal/10" />
        </div>
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className="mx-auto max-w-6xl">
        {header}
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white px-4 py-12 text-center ring-1 ring-charcoal/10">
          <AlertCircle size={40} className="text-accent/60" />
          <p className="font-semibold">{error && 'message' in error ? error.message : 'Something went wrong'}</p>
          <button type="button" onClick={() => void refetch()} className="text-sm font-semibold underline">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (quote.lines.length === 0) {
    return (
      <div className="mx-auto max-w-6xl">
        {header}
        <div className="flex flex-col items-center gap-3 rounded-lg bg-white px-4 py-12 text-center ring-1 ring-charcoal/10">
          <PackageOpen size={40} className="text-forest/40" />
          <p className="font-semibold">There is nothing to check out</p>
          <p className="max-w-sm text-sm text-charcoal/60">
            {quote.soldOutCount > 0
              ? 'Everything in your cart is out of stock right now. Remove those items or switch to another format.'
              : 'Your cart is empty.'}
          </p>
          <Link
            to={quote.soldOutCount > 0 ? '/cart' : '/catalogue'}
            className="mt-2 rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            {quote.soldOutCount > 0 ? 'Back to cart' : 'Browse books'}
          </Link>
        </div>
      </div>
    );
  }

  const hasDigital = quote.lines.some((l) => l.digital);
  return (
    <div className="mx-auto max-w-6xl">
      {header}
      {banner && (
        <div
          ref={bannerRef}
          role="alert"
          className={`mb-4 flex items-start gap-2 rounded-md p-3 text-sm ${
            banner.tone === 'changed' ? 'bg-amber-50 text-amber-800' : 'bg-red-50 text-red-700'
          }`}
        >
          {banner.tone === 'changed' ? (
            <RefreshCw size={18} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
          )}
          <span>
            {banner.message}
            {banner.tone === 'changed' && ' The summary now shows the current prices and stock.'}
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-4">
          {needsAddress && (
            <AddressSection
              addresses={addresses}
              loading={addressesLoading}
              choice={choice}
              onChoose={(next) => {
                setAddressChoice(next);
                setAddressError(null);
              }}
              form={addressForm}
              errors={addressErrors}
              onField={setField}
              saveToBook={saveToBook}
              onSaveToBook={setSaveToBook}
              bookFull={addresses.length >= MAX_ADDRESSES}
              error={addressError}
            />
          )}
          <PaymentMethodSection
            step={needsAddress ? 2 : 1}
            allowed={allowed}
            value={paymentMethod}
            onChange={setMethod}
            hasDigital={hasDigital}
          />
          <CheckoutSection step={needsAddress ? 3 : 2} icon={NotebookPen} title="Note">
            <label htmlFor="checkout-note" className="sr-only">
              Note for the order
            </label>
            <textarea
              id="checkout-note"
              rows={3}
              maxLength={NOTE_MAX}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={
                needsAddress ? 'e.g. Call before delivering, deliver during office hours…' : 'Anything we should know?'
              }
              className="w-full resize-y rounded-md border border-charcoal/20 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <p className="mt-1 text-right text-xs text-charcoal/50">
              {note.length}/{NOTE_MAX}
            </p>
          </CheckoutSection>
          {!needsAddress && (
            <p className="text-sm text-charcoal/60">
              Only e-books and audiobooks: nothing is shipped. They appear in your library once the payment goes
              through.
            </p>
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <CheckoutSummary quote={quote} placing={placing} refreshing={isFetching} onPlaceOrder={handlePlaceOrder} />
        </div>
      </div>
      {password.dialog}
    </div>
  );
}
