# Community Disaster Preparedness Portal (Prototype)

A minimal, working prototype (Flask + Leaflet) for a disaster preparedness portal that shows:
- Typhoon flood zones (polygon)
- Earthquake hazard zones (polygon)
- Tsunami inundation zones (polygon)
- Emergency shelters (points)
- Evacuation routes (lines)
- Nearest shelter lookup and simple evacuation route visualization

## How to run locally

Requirements:
- Python 3.8+
- pip

Steps:
```bash
# clone repo or download files
cd disaster-portal
python -m venv venv
source venv/bin/activate   # on Windows use `venv\Scripts\activate`
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000 in your browser.

This is a prototype. For production consider:
- Using PostGIS / Postgres for spatial storage
- GeoServer or TileServer for serving large datasets
- Authentication & admin interfaces for shelter management
- Official APIs for live hazard feeds (PAGASA, PHIVOLCS)
