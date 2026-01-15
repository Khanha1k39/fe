const AboutPage = () => {
  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="bg-white shadow rounded-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">About This Project</h1>
        
        <div className="prose max-w-none">
          <p className="text-lg text-gray-600 mb-4">
            This is a modern React application built with the latest tools and best practices.
          </p>
          
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Tech Stack</h2>
          <ul className="list-disc list-inside space-y-2 text-gray-600 mb-6">
            <li><strong>React 19</strong> - Latest version with concurrent features</li>
            <li><strong>TypeScript</strong> - Type-safe JavaScript development</li>
            <li><strong>Vite</strong> - Fast build tool and dev server</li>
            <li><strong>React Router</strong> - Client-side routing</li>
            <li><strong>Tailwind CSS</strong> - Utility-first CSS framework</li>
          </ul>
          
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Project Structure</h2>
          <div className="bg-gray-50 p-4 rounded-lg">
            <pre className="text-sm text-gray-700">
{`src/
├── components/          # Reusable UI components
│   ├── ui/             # Basic UI components
│   └── layout/         # Layout components
├── pages/              # Page components
├── hooks/              # Custom React hooks
├── services/           # API and external services
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
├── constants/          # Application constants
└── contexts/           # React contexts`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AboutPage
