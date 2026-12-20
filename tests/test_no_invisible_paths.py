import os, unicodedata, unittest
class T(unittest.TestCase):
 def test_no_invisible_format_chars_in_paths(self):
  bad=[]
  for root,dirs,files in os.walk('.'):
   if '.git' in root.split(os.sep): continue
   for n in dirs+files:
    if any(unicodedata.category(c)=='Cf' for c in n): bad.append(os.path.join(root,n))
  self.assertEqual(bad,[])
if __name__=='__main__': unittest.main()
