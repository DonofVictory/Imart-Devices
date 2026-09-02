import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Bell, CheckCircle2 } from 'lucide-react';
import type { Product } from '../../types/product';
import { notifySchema } from '../../utils/validationSchemas';
import type { NotifyFormData } from '../../utils/validationSchemas';
import { Modal } from './Modal';
import { Input } from './Input';
import { Button } from './Button';

interface NotifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

export const NotifyModal: React.FC<NotifyModalProps> = ({
  isOpen,
  onClose,
  product,
}) => {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NotifyFormData>({
    resolver: zodResolver(notifySchema),
    defaultValues: {
      email: '',
      phone: '',
      productName: product?.name || '',
    },
  });

  const onSubmit = async (_data: NotifyFormData) => {
    // Simulate notification registration
    await new Promise((res) => setTimeout(res, 600));
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    reset();
    onClose();
  };

  if (!product) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Priority Arrival Alert">
      {!submitted ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-900/60">
            <div className="w-10 h-10 rounded-lg bg-purple-600 text-white flex items-center justify-center font-semibold">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">
                {product.name}
              </h4>
              <p className="text-xs text-purple-600 dark:text-purple-300 font-medium">
                Status: Coming Soon
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            Be the first to know when this item lands at Imart Devices. We will alert you immediately prices and stock become available.
          </p>

          <Input
            label="Email Address"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Phone Number (Optional)"
            placeholder="08012345678"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full justify-center"
            isLoading={isSubmitting}
            leftIcon={<Bell className="w-4 h-4" />}
          >
            Notify Me When Available
          </Button>
        </form>
      ) : (
        <div className="text-center py-6 space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white font-heading">
              You’re on the VIP list!
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              We’ve reserved your notification request for <span className="font-semibold text-purple-600 dark:text-purple-400">{product.name}</span>.
            </p>
          </div>
          <Button variant="secondary" size="md" className="w-full justify-center" onClick={handleClose}>
            Done
          </Button>
        </div>
      )}
    </Modal>
  );
};
