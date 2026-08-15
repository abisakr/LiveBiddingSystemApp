# Mero Doctor - Color Scheme Guide

## Role-Based Color Scheme

The platform uses a consistent color scheme for each user role:

---

## 1. PATIENT PORTAL - BLUE 🔵

### Colors Used
- **Primary:** `#3B82F6` (Blue-600)
- **Light Background:** `#EFF6FF` (Blue-50)
- **Gradient Background:** `from-blue-50 to-cyan-100`
- **Border:** `border-blue-600` (top border)
- **Focus Ring:** `focus:ring-blue-500`
- **Hover State:** `hover:bg-blue-700`

### Elements
- **Login Button:** Blue-600 background
- **Form Inputs:** Blue focus ring
- **Links:** Blue-600 text
- **Icons:** Hospital/User theme

### URL
- Login: `/patientlogin`
- Dashboard: `/patient-dashboard`

---

## 2. DOCTOR PORTAL - GREEN 🟢

### Colors Used
- **Primary:** `#16A34A` (Green-600)
- **Light Background:** `#F0FDF4` (Green-50)
- **Gradient Background:** `from-green-50 to-emerald-100`
- **Border:** `border-green-600` (top border)
- **Focus Ring:** `focus:ring-green-500`
- **Hover State:** `hover:bg-green-700`

### Elements
- **Login Button:** Green-600 background
- **Form Inputs:** Green focus ring
- **Links:** Green-600 text
- **Icons:** Doctor/Medical theme

### URL
- Login: `/doctorlogin`
- Dashboard: `/doctor-dashboard`

---

## 3. ADMIN PORTAL - PURPLE 🟣

### Colors Used
- **Primary:** `#9333EA` (Purple-600)
- **Light Background:** `#F3E8FF` (Purple-50)
- **Gradient Background:** `from-purple-50 to-violet-100`
- **Border:** `border-purple-600` (top border)
- **Focus Ring:** `focus:ring-purple-600`
- **Hover State:** `hover:bg-purple-700`

### Elements
- **Login Button:** Purple-600 background
- **Form Inputs:** Purple focus ring
- **Links:** Purple-600 text
- **Icons:** Settings/Admin theme

### URL
- Login: `/adminlogin`
- Dashboard: `/admin-dashboard`

---

## Landing Page Color Scheme

### Navbar
- Background: White with shadow
- Logo: Gradient text (blue to green)
- Icon: Hospital emoji

### Hero Section
- Background: Gradient `from-blue-50 to-indigo-100`
- Heading: Gradient text `from-blue-600 to-green-600`
- CTA Buttons: Blue and Green

### Feature Cards
- Patient Features: Blue gradients
- Doctor Features: Green gradients
- Admin Features: Purple gradients

### Footer
- Background: Dark gray (`bg-gray-900`)
- Text: White

---

## Tailwind CSS Classes Reference

### Blue Theme (Patient)
```tailwind
bg-blue-600          /* Primary button */
bg-blue-700          /* Hover button */
text-blue-600        /* Links */
focus:ring-blue-500  /* Input focus */
border-blue-600      /* Borders */
from-blue-50 to-cyan-100  /* Background gradient */
```

### Green Theme (Doctor)
```tailwind
bg-green-600         /* Primary button */
bg-green-700         /* Hover button */
text-green-600       /* Links */
focus:ring-green-500 /* Input focus */
border-green-600     /* Borders */
from-green-50 to-emerald-100  /* Background gradient */
```

### Purple Theme (Admin)
```tailwind
bg-purple-600        /* Primary button */
bg-purple-700        /* Hover button */
text-purple-600      /* Links */
focus:ring-purple-600 /* Input focus */
border-purple-600    /* Borders */
from-purple-50 to-violet-100  /* Background gradient */
```

---

## Visual Distinction

| Element | Patient | Doctor | Admin |
|---------|---------|--------|-------|
| **Theme Color** | 🔵 Blue | 🟢 Green | 🟣 Purple |
| **Primary Shade** | Blue-600 | Green-600 | Purple-600 |
| **Background** | Blue tints | Green tints | Purple tints |
| **Icon** | 👤 | 👨‍⚕️ | ⚙️ |
| **Portal Heading** | Patient Portal | Doctor Portal | Admin Portal |

---

## Implementation in Components

### PatientLoginForm.tsx
```jsx
<div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100">
  <div className="bg-white border-t-4 border-blue-600">
    <button className="bg-blue-600 hover:bg-blue-700">Login</button>
  </div>
</div>
```

### DoctorLoginForm.tsx
```jsx
<div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
  <div className="bg-white border-t-4 border-green-600">
    <button className="bg-green-600 hover:bg-green-700">Login</button>
  </div>
</div>
```

### AdminLoginForm.tsx
```jsx
<div className="min-h-screen bg-gradient-to-br from-purple-50 to-violet-100">
  <div className="bg-white border-t-4 border-purple-600">
    <button className="bg-purple-600 hover:bg-purple-700">Login</button>
  </div>
</div>
```

---

## Consistency Rules

1. **Role-Based Colors:** Always use the designated color for each role
2. **Gradient Backgrounds:** Use subtle gradients for login pages
3. **Button Styling:** Dark color with lighter hover state
4. **Focus States:** Match role color for input focus rings
5. **Links:** Use role color for all navigation links
6. **Borders:** Use top border on login cards (4px)
7. **Icons:** Include emoji icon in portal heading
8. **Typography:** Use gray-900 for headings, gray-600 for subtext

---

## Accessibility

All color choices:
- ✅ Meet WCAG AA contrast requirements
- ✅ Are distinguishable by colorblind users
- ✅ Work well on mobile and desktop
- ✅ Print-friendly

---

## Maintenance

When updating colors:
1. Always maintain role-based distinction
2. Update all related CSS classes
3. Test on all browsers
4. Verify hover and focus states
5. Update this documentation

---