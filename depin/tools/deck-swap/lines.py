import pymupdf as f, sys
def lines(p):
    out=[]
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            sp=[s for s in l['spans'] if s['text'].strip()]
            if not sp: continue
            # join with spaces where gap
            t='';prev=None
            for s in l['spans']:
                if prev is not None and s['bbox'][0]-prev>s['size']*0.15: t+=' '
                t+=s['text'];prev=s['bbox'][2]
            out.append((t.strip(),l['bbox'],sp[0]['size'],sp[0]['color'],l['spans']))
    return out
if __name__=='__main__':
    d=f.open('base.pdf')
    for pn in map(int,sys.argv[1:]):
        print('=== p',pn)
        for t,bb,sz,c,_ in lines(d[pn-1]):
            print([round(x) for x in bb],round(sz,1),hex(c),t)
