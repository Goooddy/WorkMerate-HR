import { Footer } from '@/components/Footer'
import { ProductHeader } from '@/components/ProductHeader'

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ProductHeader />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
    </>
  )
}
