import React from 'react'

const points = [
  {
    title: 'Product information',
    description: 'Images and descriptions are provided to help you make an informed decision, though slight variations may occur.',
  },
  {
    title: 'Pricing and availability',
    description: 'Prices and stock levels may change without notice, and some products may be temporarily unavailable.',
  },
  {
    title: 'Third-party links',
    description: 'Our site may contain links to external services. We are not responsible for their content or practices.',
  },
]

const Disclaimer = () => {
  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto mb-8 max-w-7xl rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-10 text-white shadow-lg'>
        <h1 className='text-3xl font-bold sm:text-4xl'>Disclaimer</h1>
        <p className='mt-3 max-w-2xl text-sm text-blue-100 sm:text-base'>
          Please review the following notice before making a purchase or using our platform.
        </p>
      </div>

      <div className='mx-auto max-w-7xl space-y-6'>
        <div className='rounded-2xl border border-blue-100 bg-white p-6 shadow-sm'>
          <h2 className='text-2xl font-semibold text-gray-800'>General notice</h2>
          <p className='mt-3 text-sm leading-7 text-gray-600 sm:text-base'>
            ShopNext provides its website and services for informational and commercial purposes. While we make every effort to keep
            information accurate and up to date, we do not guarantee that all details are error-free or permanently current.
          </p>
        </div>

        <div className='grid gap-4 md:grid-cols-3'>
          {points.map((item) => (
            <div key={item.title} className='rounded-2xl border border-blue-100 bg-white p-5 shadow-sm'>
              <h3 className='text-lg font-semibold text-gray-800'>{item.title}</h3>
              <p className='mt-2 text-sm leading-6 text-gray-600'>{item.description}</p>
            </div>
          ))}
        </div>

        <div className='rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm'>
          <h3 className='text-lg font-semibold text-amber-800'>Important reminder</h3>
          <p className='mt-2 text-sm leading-7 text-amber-700 sm:text-base'>
            Please double-check product details, delivery timing, and payment information before completing your order.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Disclaimer
