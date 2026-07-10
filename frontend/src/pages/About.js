import React from 'react'

const highlights = [
  {
    title: 'Customer-first shopping',
    description: 'We focus on a smooth, trustworthy experience from browsing to checkout.',
  },
  {
    title: 'Curated products',
    description: 'Every item is selected to offer value, quality, and everyday usefulness.',
  },
  {
    title: 'Fast support',
    description: 'Our team is here to help with questions, orders, and post-purchase support.',
  },
]

const About = () => {
  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto mb-8 max-w-7xl rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-10 text-white shadow-lg'>
        <h1 className='text-3xl font-bold sm:text-4xl'>About ShopNext</h1>
        <p className='mt-3 max-w-2xl text-sm text-blue-100 sm:text-base'>
          ShopNext is your everyday destination for convenient, reliable online shopping with a modern experience.
        </p>
      </div>

      <div className='mx-auto max-w-7xl space-y-6'>
        <div className='grid gap-6 lg:grid-cols-[1.2fr_0.8fr]'>
          <div className='rounded-2xl border border-blue-100 bg-white p-6 shadow-sm'>
            <h2 className='text-2xl font-semibold text-gray-800'>Who we are</h2>
            <p className='mt-3 text-sm leading-7 text-gray-600 sm:text-base'>
              We believe online shopping should feel simple, transparent, and enjoyable. ShopNext brings together
              a wide selection of essentials and trending products with clear information, secure purchasing,
              and dependable delivery support.
            </p>
            <ul className='mt-5 space-y-3 text-sm text-gray-600 sm:text-base'>
              <li>• Easy browsing for products that matter to everyday life.</li>
              <li>• Clear policies so you always know what to expect.</li>
              <li>• Friendly support for a confident and stress-free shopping experience.</li>
            </ul>
          </div>

          <div className='rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-6 shadow-sm'>
            <h3 className='text-xl font-semibold text-gray-800'>Why customers love us</h3>
            <div className='mt-4 space-y-3'>
              <div className='rounded-xl bg-white p-3 shadow-sm'>
                <p className='font-medium text-gray-800'>Trusted shopping</p>
                <p className='mt-1 text-sm text-gray-600'>We focus on honest descriptions and dependable service.</p>
              </div>
              <div className='rounded-xl bg-white p-3 shadow-sm'>
                <p className='font-medium text-gray-800'>Simple checkout</p>
                <p className='mt-1 text-sm text-gray-600'>Fast and straightforward steps from cart to confirmation.</p>
              </div>
            </div>
          </div>
        </div>

        <div className='grid gap-4 md:grid-cols-3'>
          {highlights.map((item) => (
            <div key={item.title} className='rounded-2xl border border-blue-100 bg-white p-5 shadow-sm'>
              <h3 className='text-lg font-semibold text-gray-800'>{item.title}</h3>
              <p className='mt-2 text-sm leading-6 text-gray-600'>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default About
