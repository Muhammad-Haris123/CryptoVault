from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import secrets
import string
import re
from datetime import datetime
import uvicorn

app = FastAPI(
    title="Advanced Password Generator API",
    description="A comprehensive password generation API with customizable options",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Character sets
CHARACTER_SETS = {
    "uppercase": string.ascii_uppercase,
    "lowercase": string.ascii_lowercase,
    "numbers": string.digits,
    "symbols": "!@#$%^&*()_+-=[]{}|;:,.<>?",
    "similar": "0O1lI",
    "ambiguous": "{}[]()/\\~,;.<>"
}

# Pydantic models
class PasswordRequest(BaseModel):
    length: int = Field(12, ge=4, le=128, description="Password length between 4 and 128")
    include_uppercase: bool = Field(True, description="Include uppercase letters")
    include_lowercase: bool = Field(True, description="Include lowercase letters")
    include_numbers: bool = Field(True, description="Include numbers")
    include_symbols: bool = Field(True, description="Include special symbols")
    exclude_similar: bool = Field(False, description="Exclude similar characters")
    exclude_ambiguous: bool = Field(False, description="Exclude ambiguous characters")
    require_all_types: bool = Field(False, description="Require at least one character from each selected type")
    avoid_repeating: bool = Field(False, description="Avoid repeating characters")
    custom_chars: Optional[str] = Field("", description="Custom characters to include")
    exclude_chars: Optional[str] = Field("", description="Characters to exclude")

class PasswordResponse(BaseModel):
    password: str
    strength: Dict[str, Any]
    settings: PasswordRequest
    generated_at: datetime

class PasswordStrength(BaseModel):
    level: str
    score: int
    text: str
    suggestions: List[str]

class PresetRequest(BaseModel):
    name: str
    settings: PasswordRequest

class PresetResponse(BaseModel):
    name: str
    settings: PasswordRequest
    created_at: datetime

# In-memory storage (replace with database in production)
password_history: List[PasswordResponse] = []
saved_presets: Dict[str, PresetResponse] = {}

# Password generation functions
def build_character_set(settings: PasswordRequest) -> str:
    """Build character set based on settings"""
    charset = ""
    
    if settings.include_uppercase:
        charset += CHARACTER_SETS["uppercase"]
    if settings.include_lowercase:
        charset += CHARACTER_SETS["lowercase"]
    if settings.include_numbers:
        charset += CHARACTER_SETS["numbers"]
    if settings.include_symbols:
        charset += CHARACTER_SETS["symbols"]
    
    # Add custom characters
    if settings.custom_chars:
        charset += settings.custom_chars
    
    # Remove excluded characters
    if settings.exclude_similar:
        charset = remove_characters(charset, CHARACTER_SETS["similar"])
    if settings.exclude_ambiguous:
        charset = remove_characters(charset, CHARACTER_SETS["ambiguous"])
    if settings.exclude_chars:
        charset = remove_characters(charset, settings.exclude_chars)
    
    return charset

def remove_characters(charset: str, chars_to_remove: str) -> str:
    """Remove specified characters from charset"""
    return "".join(char for char in charset if char not in chars_to_remove)

def generate_password(settings: PasswordRequest) -> str:
    """Generate password based on settings"""
    charset = build_character_set(settings)
    
    if not charset:
        raise HTTPException(status_code=400, detail="No character types selected")
    
    password = ""
    used_chars = set()
    
    for i in range(settings.length):
        char = None
        attempts = 0
        max_attempts = 100
        
        while char is None or (settings.avoid_repeating and char in used_chars and attempts < max_attempts):
            char = secrets.choice(charset)
            attempts += 1
        
        password += char
        if settings.avoid_repeating:
            used_chars.add(char)
    
    # Ensure all types are represented if required
    if settings.require_all_types:
        password = ensure_all_types(password, settings)
    
    return password

def ensure_all_types(password: str, settings: PasswordRequest) -> str:
    """Ensure password contains at least one character from each selected type"""
    type_sets = {}
    if settings.include_uppercase:
        type_sets["uppercase"] = CHARACTER_SETS["uppercase"]
    if settings.include_lowercase:
        type_sets["lowercase"] = CHARACTER_SETS["lowercase"]
    if settings.include_numbers:
        type_sets["numbers"] = CHARACTER_SETS["numbers"]
    if settings.include_symbols:
        type_sets["symbols"] = CHARACTER_SETS["symbols"]
    
    for type_name, char_set in type_sets.items():
        if not any(char in char_set for char in password):
            # Replace a random character with one from the required type
            random_index = secrets.randbelow(len(password))
            random_char = secrets.choice(char_set)
            password = password[:random_index] + random_char + password[random_index + 1:]
    
    return password

def calculate_password_strength(password: str) -> PasswordStrength:
    """Calculate password strength"""
    score = 0
    suggestions = []
    length = len(password)
    
    # Length scoring
    if length >= 8:
        score += 1
    else:
        suggestions.append("Use at least 8 characters")
    
    if length >= 12:
        score += 1
    if length >= 16:
        score += 1
    if length >= 20:
        score += 1
    
    # Character variety scoring
    has_lower = bool(re.search(r'[a-z]', password))
    has_upper = bool(re.search(r'[A-Z]', password))
    has_digit = bool(re.search(r'[0-9]', password))
    has_special = bool(re.search(r'[^A-Za-z0-9]', password))
    
    if has_lower:
        score += 1
    else:
        suggestions.append("Include lowercase letters")
    
    if has_upper:
        score += 1
    else:
        suggestions.append("Include uppercase letters")
    
    if has_digit:
        score += 1
    else:
        suggestions.append("Include numbers")
    
    if has_special:
        score += 1
    else:
        suggestions.append("Include special characters")
    
    # Complexity scoring
    unique_chars = len(set(password))
    if unique_chars / length > 0.7:
        score += 1
    if unique_chars / length > 0.9:
        score += 1
    
    # Determine strength level
    if score < 3:
        level = "weak"
        text = "Weak"
    elif score < 5:
        level = "fair"
        text = "Fair"
    elif score < 7:
        level = "good"
        text = "Good"
    else:
        level = "strong"
        text = "Strong"
    
    return PasswordStrength(
        level=level,
        score=score,
        text=text,
        suggestions=suggestions
    )

# API Endpoints
@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "Advanced Password Generator API", "version": "1.0.0"}

@app.post("/generate", response_model=PasswordResponse)
async def generate_password_endpoint(request: PasswordRequest):
    """Generate a password with specified settings"""
    try:
        password = generate_password(request)
        strength = calculate_password_strength(password)
        
        response = PasswordResponse(
            password=password,
            strength=strength.dict(),
            settings=request,
            generated_at=datetime.now()
        )
        
        # Add to history (in production, save to database)
        password_history.insert(0, response)
        if len(password_history) > 100:  # Keep only last 100
            password_history.pop()
        
        return response
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/strength")
async def check_password_strength(password: str):
    """Check strength of a given password"""
    strength = calculate_password_strength(password)
    return strength

@app.get("/history", response_model=List[PasswordResponse])
async def get_password_history(limit: int = 50):
    """Get password generation history"""
    return password_history[:limit]

@app.delete("/history")
async def clear_password_history():
    """Clear password generation history"""
    password_history.clear()
    return {"message": "History cleared"}

@app.post("/presets", response_model=PresetResponse)
async def save_preset(preset: PresetRequest):
    """Save a password generation preset"""
    preset_response = PresetResponse(
        name=preset.name,
        settings=preset.settings,
        created_at=datetime.now()
    )
    saved_presets[preset.name] = preset_response
    return preset_response

@app.get("/presets", response_model=List[PresetResponse])
async def get_presets():
    """Get all saved presets"""
    return list(saved_presets.values())

@app.get("/presets/{preset_name}", response_model=PresetResponse)
async def get_preset(preset_name: str):
    """Get a specific preset by name"""
    if preset_name not in saved_presets:
        raise HTTPException(status_code=404, detail="Preset not found")
    return saved_presets[preset_name]

@app.delete("/presets/{preset_name}")
async def delete_preset(preset_name: str):
    """Delete a preset by name"""
    if preset_name not in saved_presets:
        raise HTTPException(status_code=404, detail="Preset not found")
    del saved_presets[preset_name]
    return {"message": f"Preset '{preset_name}' deleted"}

@app.get("/presets/quick/list")
async def get_quick_presets():
    """Get predefined quick presets"""
    quick_presets = {
        "basic": PasswordRequest(
            length=8,
            include_uppercase=True,
            include_lowercase=True,
            include_numbers=True,
            include_symbols=False
        ),
        "strong": PasswordRequest(
            length=16,
            include_uppercase=True,
            include_lowercase=True,
            include_numbers=True,
            include_symbols=True,
            require_all_types=True
        ),
        "maximum": PasswordRequest(
            length=32,
            include_uppercase=True,
            include_lowercase=True,
            include_numbers=True,
            include_symbols=True,
            require_all_types=True,
            avoid_repeating=True
        ),
        "memorable": PasswordRequest(
            length=12,
            include_uppercase=True,
            include_lowercase=True,
            include_numbers=True,
            include_symbols=True,
            exclude_similar=True,
            exclude_ambiguous=True
        ),
        "pin": PasswordRequest(
            length=6,
            include_uppercase=False,
            include_lowercase=False,
            include_numbers=True,
            include_symbols=False
        )
    }
    return quick_presets

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
