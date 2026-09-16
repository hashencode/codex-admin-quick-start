import { Alert, Spin, theme } from 'antd'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/esm/Page/AnnotationLayer.css'

void React

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

const PDF_PAGE_MAX_WIDTH = 800
const PDF_PAGE_HORIZONTAL_PADDING = 32

const useResponsivePdfPageWidth = () => {
  const observerRef = useRef<ResizeObserver | null>(null)
  const [pageWidth, setPageWidth] = useState(PDF_PAGE_MAX_WIDTH)

  const previewContainerRef = useCallback((container: HTMLDivElement | null) => {
    observerRef.current?.disconnect()
    observerRef.current = null

    if (!container) {
      return
    }

    const updatePageWidth = (containerWidth: number) => {
      setPageWidth(
        Math.min(
          PDF_PAGE_MAX_WIDTH,
          Math.max(1, Math.floor(containerWidth - PDF_PAGE_HORIZONTAL_PADDING))
        )
      )
    }

    const initialWidth = container.clientWidth
    if (initialWidth > 0) {
      updatePageWidth(initialWidth)
    }

    observerRef.current = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width
      if (width && width > 0) {
        updatePageWidth(width)
      }
    })
    observerRef.current.observe(container)
  }, [])

  useEffect(() => {
    return () => observerRef.current?.disconnect()
  }, [])

  return { pageWidth, previewContainerRef }
}

type FilePreviewPdfContentProps = {
  source: string
  onError: () => void
}

export const FilePreviewPdfContent = ({ source, onError }: FilePreviewPdfContentProps) => {
  const [numPages, setNumPages] = useState<number>()
  const { token } = theme.useToken()
  const { pageWidth, previewContainerRef } = useResponsivePdfPageWidth()

  return (
    <div
      ref={previewContainerRef}
      className="h-[70vh] min-h-[480px] overflow-y-auto overflow-x-hidden rounded-md border border-solid"
      style={{
        backgroundColor: token.colorBgLayout,
        borderColor: token.colorBorderSecondary,
      }}
    >
      <Document
        file={source}
        loading={
          <div className="flex h-full items-center justify-center" role="status">
            <Spin description="正在加载 PDF 预览" />
          </div>
        }
        error={
          <div className="flex h-full items-center justify-center p-6">
            <Alert
              showIcon
              type="warning"
              title="PDF 预览加载失败"
              description="文件服务暂不支持在线预览，请下载后查看。"
            />
          </div>
        }
        onLoadError={onError}
        onLoadSuccess={({ numPages: loadedPages }) => setNumPages(loadedPages)}
      >
        {Array.from({ length: numPages ?? 0 }, (_, index) => (
          <div key={`page_${index + 1}`} className="mb-4 flex justify-center last:mb-0">
            <Page
              loading={
                <div className="flex min-h-[240px] items-center justify-center" role="status">
                  <Spin description="正在加载 PDF 预览" />
                </div>
              }
              pageNumber={index + 1}
              width={pageWidth}
              renderAnnotationLayer={false}
              renderTextLayer={false}
              onLoadError={onError}
              onRenderError={onError}
            />
          </div>
        ))}
      </Document>
    </div>
  )
}
