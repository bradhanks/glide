'use client'

import { Fragment } from 'react'
import { CheckIcon, MinusIcon, PlusIcon } from '@heroicons/react/16/solid'
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'

const tiers = [
  {
    name: 'Essential Clean',
    description: 'Perfect for homeowners who want sparkling windows.',
    priceMonthly: '$99',
    priceYearly: '$1,188',
    href: '/window-cleaning-quote',
    highlights: [
      { description: '2 cleanings per year' },
      { description: 'Basic window cleaning' },
      { description: 'Screen cleaning included' },
      { description: 'Track & sill cleaning', disabled: true },
      { description: 'Priority scheduling', disabled: true },
      { description: 'Dedicated account manager', disabled: true },
    ],
  },
  {
    name: 'Property Care Plus',
    description: 'Complete maintenance for property owners.',
    priceMonthly: '$249',
    priceYearly: '$2,988',
    href: '/window-cleaning-quote',
    popular: true,
    highlights: [
      { description: '4 cleanings per year' },
      { description: 'Interior & exterior cleaning' },
      { description: 'Screen cleaning included' },
      { description: 'Track & sill deep clean' },
      { description: 'Priority scheduling' },
      { description: 'Dedicated account manager', disabled: true },
    ],
  },
  {
    name: 'Portfolio Plan',
    description: 'Comprehensive service for multi-property portfolios.',
    priceMonthly: 'Custom',
    priceYearly: 'Custom',
    href: '/window-cleaning-quote',
    highlights: [
      { description: 'Monthly or custom schedule' },
      { description: 'Interior & exterior cleaning' },
      { description: 'Screen cleaning included' },
      { description: 'Track & sill deep clean' },
      { description: 'Priority scheduling' },
      { description: 'Dedicated account manager' },
    ],
  },
]

type TierValue = string | boolean

const sections: {
  name: string
  features: {
    name: string
    tiers: Record<string, TierValue>
  }[]
}[] = [
  {
    name: 'Service Frequency',
    features: [
      { name: 'Annual cleanings', tiers: { 'Essential Clean': '2x', 'Property Care Plus': '4x', 'Portfolio Plan': 'Custom' } },
      { name: 'Emergency cleaning', tiers: { 'Essential Clean': false, 'Property Care Plus': true, 'Portfolio Plan': true } },
      { name: 'Flexible scheduling', tiers: { 'Essential Clean': true, 'Property Care Plus': true, 'Portfolio Plan': true } },
    ],
  },
  {
    name: 'Services Included',
    features: [
      { name: 'Exterior window cleaning', tiers: { 'Essential Clean': true, 'Property Care Plus': true, 'Portfolio Plan': true } },
      { name: 'Interior window cleaning', tiers: { 'Essential Clean': false, 'Property Care Plus': true, 'Portfolio Plan': true } },
      { name: 'Screen cleaning', tiers: { 'Essential Clean': true, 'Property Care Plus': true, 'Portfolio Plan': true } },
      { name: 'Track & sill deep clean', tiers: { 'Essential Clean': false, 'Property Care Plus': true, 'Portfolio Plan': true } },
      { name: 'Pressure washing add-on', tiers: { 'Essential Clean': 'Available', 'Property Care Plus': '10% off', 'Portfolio Plan': '20% off' } },
      { name: 'Gutter cleaning add-on', tiers: { 'Essential Clean': 'Available', 'Property Care Plus': '10% off', 'Portfolio Plan': '20% off' } },
    ],
  },
  {
    name: 'Support & Guarantees',
    features: [
      { name: '100% satisfaction guarantee', tiers: { 'Essential Clean': true, 'Property Care Plus': true, 'Portfolio Plan': true } },
      { name: 'Priority scheduling', tiers: { 'Essential Clean': false, 'Property Care Plus': true, 'Portfolio Plan': true } },
      { name: 'Dedicated account manager', tiers: { 'Essential Clean': false, 'Property Care Plus': false, 'Portfolio Plan': true } },
      { name: 'Multi-property dashboard', tiers: { 'Essential Clean': false, 'Property Care Plus': false, 'Portfolio Plan': true } },
      { name: 'Volume discounts', tiers: { 'Essential Clean': false, 'Property Care Plus': '10%', 'Portfolio Plan': '20%+' } },
    ],
  },
]

export function PricingPlans() {
  return (
    <div className="bg-[#FEFCF9] py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-6 text-center lg:max-w-7xl lg:px-8">
        <h1 className="font-outfit text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          Pricing Built for Every Property
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 sm:text-xl">
          From single homes to entire portfolios, we&apos;ve got a plan that keeps your windows crystal
          clear year-round.
        </p>
      </div>
      <div className="relative pt-16 sm:pt-24">
        <div className="absolute inset-x-0 top-48 bottom-0 bg-[radial-gradient(circle_at_center_center,rgba(230,126,34,0.08),rgba(230,126,34,0.03),transparent_70%)]" />
        <div className="relative mx-auto max-w-2xl px-6 lg:max-w-7xl lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`-m-2 grid grid-cols-1 rounded-[2rem] ${
                  tier.popular
                    ? 'bg-gradient-to-br from-[#E67E22] to-[#D35400] shadow-2xl shadow-[#E67E22]/20 ring-2 ring-[#E67E22]'
                    : 'bg-white/80 shadow-lg ring-1 ring-gray-200'
                } max-lg:mx-auto max-lg:w-full max-lg:max-w-md`}
              >
                <div className="grid grid-cols-1 rounded-[2rem] p-2">
                  <div className={`rounded-[1.75rem] p-10 pb-9 ${tier.popular ? 'bg-white' : 'bg-white'}`}>
                    {tier.popular && (
                      <div className="mb-4 inline-block rounded-full bg-[#E67E22] px-3 py-1 text-xs font-semibold text-white">
                        Most Popular
                      </div>
                    )}
                    <h2 className="text-sm font-semibold text-[#E67E22]">
                      {tier.name} <span className="sr-only">plan</span>
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-gray-600">{tier.description}</p>
                    <div className="mt-8 flex items-center gap-4">
                      <div className="font-outfit text-5xl font-bold text-gray-900">{tier.priceMonthly}</div>
                      {tier.priceMonthly !== 'Custom' && (
                        <div className="text-sm text-gray-500">
                          <p>USD</p>
                          <p>per year</p>
                        </div>
                      )}
                    </div>
                    <div className="mt-8">
                      <a
                        href={tier.href}
                        aria-label={`Get a quote for the ${tier.name} plan`}
                        className={`inline-block rounded-xl px-6 py-3 text-center text-sm font-semibold transition-all ${
                          tier.popular
                            ? 'bg-[#E67E22] text-white hover:bg-[#D35400] hover:shadow-lg'
                            : 'bg-gray-900 text-white hover:bg-gray-800'
                        }`}
                      >
                        Get Started
                      </a>
                    </div>
                    <div className="mt-8">
                      <h3 className="text-sm font-medium text-gray-900">What&apos;s included:</h3>
                      <ul className="mt-3 space-y-3">
                        {tier.highlights.map((highlight) => (
                          <li
                            key={highlight.description}
                            data-disabled={highlight.disabled}
                            className="group flex items-start gap-4 text-sm text-gray-700 data-disabled:text-gray-400"
                          >
                            <span className="inline-flex h-6 items-center">
                              {highlight.disabled ? (
                                <MinusIcon
                                  aria-hidden="true"
                                  className="size-4 fill-gray-300"
                                />
                              ) : (
                                <CheckIcon
                                  aria-hidden="true"
                                  className="size-4 fill-[#E67E22]"
                                />
                              )}
                            </span>
                            {highlight.disabled ? <span className="sr-only">Not included:</span> : null}
                            {highlight.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Trust badges */}
          <div className="mt-24 flex flex-wrap items-center justify-center gap-12 opacity-40">
            <div className="text-sm font-medium text-gray-500">Trusted by property owners across Utah</div>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="mx-auto max-w-2xl px-6 pt-16 sm:pt-24 lg:max-w-7xl lg:px-8">
        <table className="w-full text-left max-sm:hidden">
          <caption className="sr-only">Pricing plan comparison</caption>
          <colgroup>
            <col className="w-2/5" />
            <col className="w-1/5" />
            <col className="w-1/5" />
            <col className="w-1/5" />
          </colgroup>
          <thead>
            <tr>
              <td className="p-0" />
              {tiers.map((tier) => (
                <th key={tier.name} scope="col" className="p-0">
                  <div className="text-sm font-semibold text-[#E67E22]">
                    {tier.name} <span className="sr-only">plan</span>
                  </div>
                </th>
              ))}
            </tr>
            <tr>
              <th className="p-0" />
              {tiers.map((tier) => (
                <td key={tier.name} className="px-0 pt-3 pb-0">
                  <a
                    href={tier.href}
                    aria-label={`Get started with the ${tier.name} plan`}
                    className="inline-block rounded-lg bg-[#E67E22]/10 px-3 py-2 text-sm font-semibold text-[#E67E22] ring-1 ring-inset ring-[#E67E22]/20 hover:bg-[#E67E22]/20"
                  >
                    Get started
                  </a>
                </td>
              ))}
            </tr>
          </thead>
          {sections.map((section) => (
            <tbody key={section.name} className="group">
              <tr>
                <th scope="colgroup" colSpan={4} className="px-0 pt-10 pb-0 group-first-of-type:pt-5">
                  <div className="-mx-4 rounded-lg bg-[#FFF5E6] px-4 py-3 text-sm font-semibold text-gray-900">
                    {section.name}
                  </div>
                </th>
              </tr>
              {section.features.map((feature) => (
                <tr key={feature.name} className="border-b border-gray-200 last:border-none">
                  <th scope="row" className="px-0 py-4 text-sm font-normal text-gray-600">
                    {feature.name}
                  </th>
                  {tiers.map((tier) => (
                    <td key={tier.name} className="p-4 text-center">
                      {typeof feature.tiers[tier.name] === 'string' ? (
                        <>
                          <span className="sr-only">{tier.name} includes:</span>
                          <span className="text-sm text-gray-900">{feature.tiers[tier.name]}</span>
                        </>
                      ) : (
                        <>
                          {feature.tiers[tier.name] === true ? (
                            <CheckIcon aria-hidden="true" className="inline-block size-4 fill-[#4CAF50]" />
                          ) : (
                            <MinusIcon aria-hidden="true" className="inline-block size-4 fill-gray-300" />
                          )}

                          <span className="sr-only">
                            {feature.tiers[tier.name] === true
                              ? `Included in ${tier.name}`
                              : `Not included in ${tier.name}`}
                          </span>
                        </>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>

        {/* Mobile Tabs */}
        <TabGroup className="sm:hidden">
          <TabList className="flex">
            {tiers.map((tier) => (
              <Tab
                key={tier.name}
                className="w-1/3 border-b-2 border-gray-200 py-4 text-base font-medium text-gray-600 focus:outline-none data-selected:border-[#E67E22] data-selected:text-[#E67E22]"
              >
                {tier.name}
              </Tab>
            ))}
          </TabList>
          <TabPanels as={Fragment}>
            {tiers.map((tier) => (
              <TabPanel key={tier.name} className="focus:outline-none">
                <a
                  href={tier.href}
                  className="mt-8 block rounded-xl bg-[#E67E22] px-6 py-3 text-center text-sm font-semibold text-white hover:bg-[#D35400]"
                >
                  Get started
                </a>
                {sections.map((section) => (
                  <Fragment key={section.name}>
                    <div className="-mx-6 mt-10 rounded-lg bg-[#FFF5E6] px-6 py-3 text-sm font-semibold text-gray-900">
                      {section.name}
                    </div>
                    <dl>
                      {section.features.map((feature) => (
                        <div
                          key={feature.name}
                          className="grid grid-cols-2 border-b border-gray-200 py-4 last:border-none"
                        >
                          <dt className="text-sm font-normal text-gray-600">{feature.name}</dt>
                          <dd className="text-center">
                            {typeof feature.tiers[tier.name] === 'string' ? (
                              <span className="text-sm text-gray-900">{feature.tiers[tier.name]}</span>
                            ) : (
                              <>
                                {feature.tiers[tier.name] === true ? (
                                  <CheckIcon aria-hidden="true" className="inline-block size-4 fill-[#4CAF50]" />
                                ) : (
                                  <MinusIcon aria-hidden="true" className="inline-block size-4 fill-gray-300" />
                                )}

                                <span className="sr-only">{feature.tiers[tier.name] === true ? 'Yes' : 'No'}</span>
                              </>
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </Fragment>
                ))}
              </TabPanel>
            ))}
          </TabPanels>
        </TabGroup>
      </div>
    </div>
  )
}

