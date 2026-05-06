import re

with open('src/components/pages/PricingPage.tsx', 'r') as f:
    content = f.read()

# 1. Add FAQs
billing_new_items = """
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="font-semibold text-doc-slate dark:text-white flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-cyan-500" />
                    What if I need to change my plan partway through my contract?
                  </h4>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="font-semibold text-doc-slate dark:text-white flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-cyan-500" />
                    Can you invoice me?
                  </h4>
                </div>
"""
billing_search = """                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="font-semibold text-doc-slate dark:text-white flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-cyan-500" />
                    What payment methods do you accept?
                  </h4>
                </div>
              </div>"""
if billing_search in content:
    content = content.replace(billing_search, billing_search.replace('              </div>', billing_new_items + '              </div>'))

security_section = """
            <div className="md:col-span-2 mt-4">
              <h3 className="text-xl font-bold text-doc-slate dark:text-white mb-4">
                Security & Technical Questions
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="font-semibold text-doc-slate dark:text-white flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-cyan-500" />
                    Is my data safe with AllThingsDoc?
                  </h4>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="font-semibold text-doc-slate dark:text-white flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-cyan-500" />
                    Will AllThingsDoc work for my industry?
                  </h4>
                </div>
              </div>
            </div>
"""
if '              </div>\n            </div>\n          </div>\n        </div>' in content:
    content = content.replace('              </div>\n            </div>\n          </div>\n        </div>', '              </div>\n            </div>\n' + security_section + '          </div>\n        </div>')

# 2. Add Trusted By and Become Premium
trusted_section = """
        {/* Trusted By Section */}
        <div className="mb-16 text-center max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-doc-slate dark:text-white mb-6">
            Trusted by well known companies
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-6 text-slate-400 dark:text-slate-500 font-semibold text-lg">
            <span>burberry</span>
            <span>dior</span>
            <span>hp</span>
            <span>linkedin</span>
            <span>nh</span>
            <span>philips</span>
            <span>nestle</span>
            <span>luxotica</span>
            <span>oracle</span>
            <span>samsung</span>
            <span>toyota</span>
            <span>starbucks</span>
          </div>
        </div>

        {/* Become Premium Section */}
        <div className="bg-gradient-to-r from-doc-slate to-slate-800 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-8 md:p-12 text-center shadow-xl border border-slate-700/50 mb-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Shield className="w-48 h-48 text-white" />
          </div>
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Become Premium
            </h2>
            <h3 className="text-xl md:text-2xl font-semibold text-cyan-400 mb-6">
              Empower your business with AllThingsDoc
            </h3>
            <p className="text-slate-300 text-lg mb-8 leading-relaxed">
              With AllThingsDoc, you can streamline your document workflows, speed up approvals, and work smarter as a team. It's document management made easy.
            </p>
            <button className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-cyan-500/25 transition-all text-lg flex items-center justify-center mx-auto gap-2">
              Contact Sales
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
"""
education_banner_end = """          </button>
        </div>"""
if education_banner_end in content:
    content = content.replace(education_banner_end, education_banner_end + '\n' + trusted_section)

# 3. Change let's talk
lets_talk_search = """              <div className="text-4xl font-bold text-doc-slate dark:text-white mb-2">
                Let's talk
              </div>"""
lets_talk_replace = """              <div className="flex items-baseline mb-2">
                <span className="text-4xl font-bold text-doc-slate dark:text-white">
                  ${billing === 'monthly' ? '15' : '10'}
                </span>
                <span className="text-slate-500 dark:text-slate-400 ml-2">/mo</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Billed {billing === 'monthly' ? 'monthly' : 'annually ($120/yr)'}
              </p>"""
if lets_talk_search in content:
    content = content.replace(lets_talk_search, lets_talk_replace)

# Fix imports
if 'ArrowRight' not in content:
    content = content.replace("HelpCircle } from 'lucide-react';", "HelpCircle, ArrowRight } from 'lucide-react';")

with open('src/components/pages/PricingPage.tsx', 'w') as f:
    f.write(content)
