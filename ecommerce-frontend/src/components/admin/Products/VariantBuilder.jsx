import React, { useEffect, useState } from 'react';
import { useFieldArray, Controller } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';
import { Select } from '../../ui/Select';
export const VariantBuilder = ({ control, register, errors, watch, setValue, availableAttributes = [] }) => {

  const hasVariants = watch('hasVariants');
  const primaryAttribute = watch('variantConfig.primaryAttribute');

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants'
  });

  if (!hasVariants) return null;

  return (
    <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>Variant Configuration</h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
        <Controller
          name="variantConfig.primaryAttribute"
          control={control}
          rules={{ required: hasVariants ? 'Required' : false }}
          render={({ field }) => (
            <Select {...field} label="Primary Variant Type (e.g. Color)" error={errors.variantConfig?.primaryAttribute?.message}>
              <option value="">Select Primary Type</option>
              {availableAttributes.map(a => (
                <option key={a._id} value={a._id}>{a.name}</option>
              ))}
            </Select>
          )}
        />

        <Controller
          name="variantConfig.subAttribute"
          control={control}
          render={({ field }) => (
            <Select {...field} label="Sub Variant Type (Optional, e.g. Size)" error={errors.variantConfig?.subAttribute?.message}>
              <option value="">None</option>
              {availableAttributes.filter(a => a._id !== primaryAttribute).map(a => (
                <option key={a._id} value={a._id}>{a.name}</option>
              ))}
            </Select>
          )}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h4 style={{ fontSize: '1.125rem', fontWeight: 500 }}>Primary Variants</h4>
        <Button type="button" variant="outline" size="sm" onClick={() => append({ primaryValue: '', price: '', stock: '', subVariants: [] })}>
          <Plus size={16} /> Add Primary Variant
        </Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {fields.map((field, index) => (
          <VariantRow
            key={field.id}
            index={index}
            control={control}
            register={register}
            errors={errors}
            remove={() => remove(index)}
            watch={watch}
            setValue={setValue}
          />
        ))}
        {fields.length === 0 && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)' }}>
            No variants configured. Click "Add Primary Variant" to start.
          </div>
        )}
      </div>
    </div>
  );
};

const VariantRow = ({ index, control, register, errors, remove, watch, setValue }) => {
  const { fields: subFields, append: appendSub, remove: removeSub } = useFieldArray({
    control,
    name: `variants.${index}.subVariants`
  });

  const hasSubAttribute = !!watch('variantConfig.subAttribute');

  return (
    <div style={{ padding: '1rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <Input
            label="Primary Value"
            {...register(`variants.${index}.primaryValue`, { required: 'Required' })}
            placeholder="e.g. Black"
            error={errors.variants?.[index]?.primaryValue?.message}
          />
        </div>
        {!hasSubAttribute && (
          <>

            <div style={{ flex: 1 }}>
              <Input
                type="number" step="0.01"
                label="Price"
                {...register(`variants.${index}.price`, { required: 'Required' })}
                error={errors.variants?.[index]?.price?.message}
              />
            </div>
            <div style={{ flex: 1 }}>
              <Input
                type="number"
                label="Stock"
                {...register(`variants.${index}.stock`, { required: 'Required' })}
                error={errors.variants?.[index]?.stock?.message}
              />
            </div>
          </>
        )}
        <Button type="button" variant="ghost" size="icon" onClick={remove} style={{ color: 'var(--color-danger)', marginTop: '1.75rem' }}>
          <Trash2 size={18} />
        </Button>
      </div>

      {hasSubAttribute && (
        <div style={{ marginTop: '1rem', paddingLeft: '2rem', borderLeft: '2px solid var(--color-border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h5 style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Sub Variants</h5>
            <Button type="button" variant="ghost" size="sm" onClick={() => appendSub({ subValue: '', price: '', stock: '' })}>
              <Plus size={14} /> Add Sub
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {subFields.map((subField, subIndex) => (
              <div key={subField.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <Input
                    {...register(`variants.${index}.subVariants.${subIndex}.subValue`, { required: 'Required' })}
                    placeholder="Value (e.g. Large)"
                    error={errors.variants?.[index]?.subVariants?.[subIndex]?.subValue?.message}
                  />
                </div>

                <div style={{ flex: 1 }}>
                  <Input
                    type="number" step="0.01"
                    {...register(`variants.${index}.subVariants.${subIndex}.price`, { required: 'Required' })}
                    placeholder="Price"
                    error={errors.variants?.[index]?.subVariants?.[subIndex]?.price?.message}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <Input
                    type="number"
                    {...register(`variants.${index}.subVariants.${subIndex}.stock`, { required: 'Required' })}
                    placeholder="Stock"
                    error={errors.variants?.[index]?.subVariants?.[subIndex]?.stock?.message}
                  />
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => removeSub(subIndex)} style={{ color: 'var(--color-danger)' }}>
                  <Trash2 size={16} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
