import React from 'react'

const policySteps = [
  {
    title: 'Request a return',
    description: 'Contact our support team within 7 days of delivery to start the return process.',
  },
  {
    title: 'Prepare the item',
    description: 'Ensure the product is unused, in original condition, and includes all packaging.',
  },
  {
    title: 'Receive a refund',
    description: 'Once approved, refunds are processed back to the original payment method within a few business days.',
  },
]

const ReturnPolicy = () => {
  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto mb-8 max-w-7xl rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-10 text-white shadow-lg'>
        <h1 className='text-3xl font-bold sm:text-4xl'>Return Policy</h1>
        <p className='mt-3 max-w-2xl text-sm text-blue-100 sm:text-base'>
          We want every purchase to feel safe and satisfying. Here is our simple return and refund process.
        </p>
      </div>

      <div className='mx-auto max-w-7xl space-y-6'>
        <div className='rounded-2xl border border-blue-100 bg-white p-6 shadow-sm'>
          <h2 className='text-2xl font-semibold text-gray-800'>How returns work</h2>
          <p className='mt-3 text-sm leading-7 text-gray-600 sm:text-base'>
            If you receive a damaged, incorrect, or unwanted item, you can request a return within 7 days of delivery.
            Approved returns will be processed promptly once the item is received and inspected.
          </p>
        </div>

        <div className='grid gap-4 md:grid-cols-3'>
          {policySteps.map((step) => (
            <div key={step.title} className='rounded-2xl border border-blue-100 bg-white p-5 shadow-sm'>
              <h3 className='text-lg font-semibold text-gray-800'>{step.title}</h3>
              <p className='mt-2 text-sm leading-6 text-gray-600'>{step.description}</p>
            </div>
          ))}
        </div>

        <div className='rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-6 shadow-sm'>
          <h3 className='text-lg font-semibold text-gray-800'>Exclusions</h3>
          <p className='mt-2 text-sm leading-7 text-gray-600 sm:text-base'>
            Items that are used, damaged through misuse, or missing original packaging may not be eligible for return.
            Please contact us with any questions before placing your order.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ReturnPolicy
