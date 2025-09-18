# Disaster Preparedness Portal (Designed Prototype)

A Flask + Leaflet prototype for a disaster preparedness portal with a modern UI design.

## Features
- Interactive Leaflet map with styled layers (flood, earthquake, tsunami).
- Sidebar with layer controls and nearest shelter info.
- Click map to find the nearest shelter.
- Warning if evacuation route intersects hazard zones.
- Responsive design (desktop & mobile).

## Run locally
```bash
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open: http://127.0.0.1:5000
