import os

filepath = r'C:\Users\memonmuz\Documents\GitHub\edinburgh-trip-app\src\data\itinerary.ts'
f = open(filepath, 'r', encoding='utf-8')
content = f.read()
f.close()

# Find Day 3 start
idx = content.find('id: 3,')
brace_idx = content.rfind('{', 0, idx)
cut_point = content.rfind('\n', 0, brace_idx)
preserved = content[:cut_point+1]
print(f'Cut point: {cut_point}')
print(f'Preserving {len(preserved)} chars')
print('OK')
