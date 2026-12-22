"""Convert the existing OcuAgent class source to editable draw.io XML."""
from pathlib import Path
import html
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / 'docs/diagrams/ocuagent_classes.puml').read_text(encoding='utf-8')
groups = []
classes = {}
notes = []
lines = source.splitlines()
i = 0
while i < len(lines):
    line = lines[i].strip()
    package = re.match(r'package "(.+)" (#[A-Fa-f0-9]+) \{', line)
    if package:
        groups.append({'name': package[1], 'color': package[2], 'classes': []})
    match = re.match(r'class (?:(?:"([^"]+)" as (\w+))|(\w+)) <<([^>]+)>>', line)
    if match:
        key = match[2] or match[3]
        members = []
        i += 1
        while lines[i].strip() != '}':
            members.append(lines[i].strip())
            i += 1
        item = {'id': key, 'name': match[1] or key, 'kind': match[4], 'members': members}
        classes[key] = item
        groups[-1]['classes'].append(item)
    note = re.match(r'note bottom of (\w+)', line)
    if note:
        content = []
        i += 1
        while lines[i].strip() != 'end note':
            content.append(lines[i].strip())
            i += 1
        notes.append((note[1], ' '.join(content)))
    i += 1

mxfile = ET.Element('mxfile', host='app.diagrams.net')
diagram = ET.SubElement(mxfile, 'diagram', id='ocuagent-classes', name='OcuAgent class diagram')
model = ET.SubElement(diagram, 'mxGraphModel', grid='1', gridSize='10', guides='1',
                      tooltips='1', connect='1', arrows='1', fold='1', page='0', math='0', shadow='0')
root = ET.SubElement(model, 'root')
ET.SubElement(root, 'mxCell', id='0')
ET.SubElement(root, 'mxCell', id='1', parent='0')

def vertex(key, value, x, y, width, height, style, parent='1'):
    cell = ET.SubElement(root, 'mxCell', id=key, value=value, style=style, vertex='1', parent=parent)
    ET.SubElement(cell, 'mxGeometry', x=str(x), y=str(y), width=str(width), height=str(height), attrib={'as': 'geometry'})
    return cell

vertex('title', 'OcuAgent — logical UML class diagram', 30, 20, 2050, 45,
       'text;html=1;align=left;fontSize=24;fontStyle=1;')
legend = ('Entity = implemented persistent class (selected attributes). Service abstraction = grouping of functions/routes, not necessarily a Python class. '
          'Client boundary = interface responsibility; integration remains incomplete. Yellow = planned. '
          'Solid lines = logical associations; dashed arrows = dependencies; dashed line = planned association. '
          'Grouping shows responsibility, not where database records are stored. Clinical approval remains with the doctor.')
vertex('legend', legend, 30, 75, 2050, 90,
       'rounded=1;whiteSpace=wrap;html=1;align=left;spacing=12;fontSize=14;fillColor=#F8FAFC;strokeColor=#CBD5E1;')

for index, group in enumerate(groups):
    gid = f'group-{index}'
    items = group['classes']
    group_notes = [(key, text) for key, text in notes if key in {c['id'] for c in items}]
    heights = {c['id']: 62 + 23 * len(c['members']) for c in items}
    note_heights = [(key, text, 55 + 19 * ((len(text) + 39) // 40)) for key, text in group_notes]
    height = 80 + sum(heights.values()) + 35 * len(items) + sum(n[2] + 20 for n in note_heights)
    vertex(gid, html.escape(group['name']), 30 + index * 420, 200, 390, height,
           'swimlane;html=1;startSize=60;horizontal=1;whiteSpace=wrap;fontStyle=1;fontSize=15;'
           f'fillColor={group["color"]};swimlaneFillColor=#FFFFFF;strokeColor=#94A3B8;collapsible=0;')
    y = 80
    for c in items:
        members = '<br/>'.join(html.escape(m) for m in c['members'])
        label = (f'<div style="text-align:center"><i>&laquo;{html.escape(c["kind"])}&raquo;</i>'
                 f'<br/><b>{html.escape(c["name"])}</b></div><hr/>'
                 f'<div style="text-align:left">{members}</div>')
        color = '#FFF0C2' if c['kind'] == 'planned' else '#FFFFFF'
        vertex(c['id'], label, 20, y, 350, heights[c['id']],
               'rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacing=8;'
               f'fontSize=13;fillColor={color};strokeColor=#475569;', gid)
        y += heights[c['id']] + 35
    for key, text, nh in note_heights:
        vertex('note-' + key, '<b>' + html.escape(key) + '</b><br/>' + html.escape(text),
               20, y, 350, nh, 'shape=note;whiteSpace=wrap;html=1;align=left;verticalAlign=top;'
               'spacing=10;fontSize=12;fillColor=#FFFBE6;strokeColor=#D6B656;', gid)
        y += nh + 20

edge_count = 0
for line in lines:
    relation = re.match(r'^(\w+)\s+(?:"([^"]+)"\s+)?(--|\.\.>|\.\.)\s+(?:"([^"]+)"\s+)?(\w+)(?:\s*:\s*(.+))?$', line)
    if not relation:
        continue
    a, left, kind, right, b, label = relation.groups()
    assert a in classes and b in classes, line
    edge_count += 1
    eid = f'edge-{edge_count}'
    style = ('edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;jettySize=auto;'
             'fontSize=11;labelBackgroundColor=#FFFFFF;strokeColor=#64748B;'
             f'endArrow={"open" if kind == "..>" else "none"};endFill=0;'
             f'dashed={0 if kind == "--" else 1};')
    edge = ET.SubElement(root, 'mxCell', id=eid, value=label or '', style=style,
                         edge='1', parent='1', source=a, target=b)
    ET.SubElement(edge, 'mxGeometry', relative='1', attrib={'as': 'geometry'})
    for suffix, multiplicity, position in [('source', left, '-0.85'), ('target', right, '0.85')]:
        if multiplicity:
            cell = ET.SubElement(root, 'mxCell', id=eid + '-' + suffix, value=multiplicity,
                                 style='edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;labelBackgroundColor=#FFFFFF;fontSize=12;',
                                 vertex='1', connectable='0', parent=eid)
            geo = ET.SubElement(cell, 'mxGeometry', x=position, y='-12', relative='1', attrib={'as': 'geometry'})
            ET.SubElement(geo, 'mxPoint', x='0', y='0', attrib={'as': 'offset'})

output = ROOT / 'docs/diagrams/ocuagent_classes.drawio'
ET.indent(mxfile)
ET.ElementTree(mxfile).write(output, encoding='utf-8', xml_declaration=True)
print(f'Exported {len(classes)} editable classes, {edge_count} relationships, {len(notes)} notes: {output}')
