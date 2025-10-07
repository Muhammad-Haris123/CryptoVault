# Advanced Password Generator - FastAPI + Next.js

A comprehensive, feature-rich password generator built with FastAPI backend and Next.js frontend, featuring customizable options, modern UI, and advanced security features.

## 🚀 Features

### Backend (FastAPI)
- **RESTful API** with comprehensive password generation endpoints
- **Password Strength Analysis** with detailed scoring and suggestions
- **Preset Management** for saving and loading custom configurations
- **Password History** tracking and management
- **CORS Support** for frontend integration
- **Type Safety** with Pydantic models
- **Auto-generated API Documentation** (Swagger UI)

### Frontend (Next.js)
- **Modern React Components** with TypeScript
- **Responsive Design** with Tailwind CSS
- **Real-time Password Generation** with live strength analysis
- **Interactive Configuration Panel** with sliders and checkboxes
- **Password History Management** with copy functionality
- **Preset System** for quick configuration switching
- **Toast Notifications** for user feedback
- **Export/Import Settings** functionality

### Security Features
- **Cryptographically Secure** random number generation
- **Configurable Character Sets** (uppercase, lowercase, numbers, symbols)
- **Exclude Similar Characters** (0, O, l, 1, I)
- **Exclude Ambiguous Characters** ({ } [ ] ( ) / \ ~ , ; . < >)
- **Require All Character Types** option
- **Avoid Repeating Characters** option
- **Custom Character Sets** support
- **Password Strength Analysis** with suggestions

## 🛠️ Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **Pydantic** - Data validation and serialization
- **Uvicorn** - ASGI server
- **Python 3.8+** - Programming language

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **Axios** - HTTP client

## 📦 Installation & Setup

### Prerequisites
- Python 3.8 or higher
- Node.js 18 or higher
- npm or yarn

### Quick Start

#### Option 1: Use Batch Files (Windows)
1. Clone the repository
2. Run `start-both.bat` to start both backend and frontend
3. Open http://localhost:3000 in your browser

#### Option 2: Manual Setup

**Backend Setup:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

**Frontend Setup:**
```bash
cd frontend
npm install
npm run dev
```

### Environment Configuration

Create a `.env.local` file in the frontend directory:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

## 🎯 Usage

### Basic Password Generation
1. Open the application in your browser
2. Adjust the password length using the slider (4-128 characters)
3. Select desired character types (uppercase, lowercase, numbers, symbols)
4. Click "Generate Password" or use the refresh button
5. Copy the generated password to clipboard

### Advanced Configuration
- **Exclude Similar Characters**: Remove confusing characters (0, O, l, 1, I)
- **Exclude Ambiguous Characters**: Remove problematic symbols
- **Require All Types**: Ensure at least one character from each selected type
- **Avoid Repeating**: Prevent consecutive duplicate characters
- **Custom Characters**: Add specific characters you want included
- **Exclude Characters**: Specify characters to avoid

### Presets
- **Quick Presets**: Basic, Strong, Maximum, Memorable, PIN
- **Custom Presets**: Save and load your own configurations
- **Export/Import**: Backup and share your settings

## 🔧 API Endpoints

### Password Generation
- `POST /generate` - Generate password with custom settings
- `GET /strength?password={password}` - Check password strength

### History Management
- `GET /history?limit={limit}` - Get password generation history
- `DELETE /history` - Clear password history

### Preset Management
- `POST /presets` - Save a new preset
- `GET /presets` - Get all saved presets
- `GET /presets/{name}` - Get specific preset
- `DELETE /presets/{name}` - Delete preset
- `GET /presets/quick/list` - Get quick presets

### API Documentation
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 📁 Project Structure

```
Random_password_Generator/
├── backend/
│   ├── main.py              # FastAPI application
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── app/                 # Next.js app directory
│   │   ├── globals.css      # Global styles
│   │   ├── layout.tsx       # Root layout
│   │   └── page.tsx         # Home page
│   ├── components/          # React components
│   │   ├── PasswordDisplay.tsx
│   │   ├── ConfigurationPanel.tsx
│   │   ├── Presets.tsx
│   │   ├── PasswordHistory.tsx
│   │   └── Toast.tsx
│   ├── context/             # React context
│   │   └── PasswordGeneratorContext.tsx
│   ├── lib/                 # Utilities
│   │   └── api.ts           # API client
│   ├── package.json         # Node.js dependencies
│   ├── tailwind.config.js   # Tailwind configuration
│   └── tsconfig.json        # TypeScript configuration
├── start-backend.bat        # Backend startup script
├── start-frontend.bat       # Frontend startup script
├── start-both.bat          # Both services startup script
└── README.md               # This file
```

## 🔒 Security Considerations

- **Client-side Generation**: All password generation happens locally
- **No Data Transmission**: Passwords are never sent to servers
- **Secure Random**: Uses cryptographically secure random number generation
- **Local Storage**: Settings and history stored in browser localStorage
- **CORS Protection**: Backend configured with appropriate CORS settings

## 🚀 Deployment

### Backend Deployment
1. Install dependencies: `pip install -r requirements.txt`
2. Set environment variables
3. Run with production server: `uvicorn main:app --host 0.0.0.0 --port 8000`

### Frontend Deployment
1. Build the application: `npm run build`
2. Start production server: `npm start`
3. Or deploy to Vercel, Netlify, etc.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:
1. Check the API documentation at http://localhost:8000/docs
2. Review the console for error messages
3. Ensure both backend and frontend are running
4. Check that the API URL is correctly configured

## 🔮 Future Enhancements

- [ ] User authentication and accounts
- [ ] Database integration for persistent storage
- [ ] Password sharing and collaboration features
- [ ] Advanced password analysis and metrics
- [ ] Mobile app development
- [ ] API rate limiting and security enhancements
- [ ] Password policy enforcement
- [ ] Bulk password generation
- [ ] Integration with password managers