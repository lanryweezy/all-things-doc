with open('src/components/pages/PricingPage.tsx', 'r') as f:
    content = f.read()

content = content.replace("ArrowLeft, CheckCircle2, Shield, Info, Check, HelpCircle", "ArrowLeft, Shield, Info, Check, HelpCircle, ArrowRight")

with open('src/components/pages/PricingPage.tsx', 'w') as f:
    f.write(content)
