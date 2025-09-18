
from flask import Flask, render_template, send_from_directory, jsonify
import os

app = Flask(__name__, static_folder='static', template_folder='templates')

@app.route('/')
def index():
    return render_template('index.html')

# Serve sample GeoJSON data
@app.route('/data/<path:filename>')
def data(filename):
    return send_from_directory(os.path.join(app.root_path, 'data'), filename)

# Simple API to find nearest shelter (returns GeoJSON Feature)
@app.route('/api/nearest_shelter/<float:lng>/<float:lat>')
def nearest_shelter(lng, lat):
    import json, math
    fn = os.path.join(app.root_path, 'data', 'shelters.geojson')
    with open(fn, 'r') as f:
        shelters = json.load(f)
    best = None
    bestd = None
    for feat in shelters['features']:
        sx, sy = feat['geometry']['coordinates']
        d = math.hypot(sx - lng, sy - lat)
        if best is None or d < bestd:
            best = feat
            bestd = d
    return jsonify(best)

if __name__ == '__main__':
    app.run(debug=True)
