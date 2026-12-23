export const picturePath=id=>id.startsWith('u')?'aromatics/'+id+'.webp':id.startsWith('p')?'photos/'+id.slice(1)+'.webp':id.startsWith('b')?'botany/'+id.slice(1)+'.webp':'cabinet/'+id+'.webp'
